"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";

import { demoAccounts } from "@/lib/demo-accounts";
import { demoLoginsEnabled, isDemoEmail } from "@/lib/demo-mode";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { STUDENT_LINK_COUNTS } from "@/lib/students";
import {
  clearReturnAccount,
  clearSession,
  createReturnAccount,
  createSession,
  getReturnAccount,
  getSession,
  requireRole,
} from "@/lib/session";

const credentials = z.object({
  identifier: z.string().trim().min(1).max(200),
  password: z.string().min(1).max(200),
});

function identifierWhere(raw: string) {
  const identifier = raw.trim().toLowerCase();
  return identifier.includes("@")
    ? ({ email: { equals: identifier, mode: "insensitive" as const } } as const)
    : ({ username: identifier } as const);
}

async function authenticate(identifier: string, password: string) {
  const user = await prisma.user.findFirst({
    where: identifierWhere(identifier),
    select: { id: true, role: true, isActive: true, passwordHash: true },
  });

  if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) return null;
  return user;
}

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name.").max(80, "Keep your name under 80 characters."),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9][a-z0-9._-]{2,29}$/,
        "Use 3-30 lowercase letters, numbers, dots, dashes or underscores.",
      ),
    email: z.string().trim().toLowerCase().email("Enter a valid email address."),
    password: z.string().min(8, "Use at least 8 characters.").max(200),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type LoginState = { error?: string };

export type RegisterState = { error?: string; fieldErrors?: Record<string, string> };

function fieldErrors(error: z.ZodError): { error: string; fieldErrors: Record<string, string> } {
  const flat = z.flattenError(error) as { fieldErrors: Record<string, string[] | undefined> };
  const result: Record<string, string> = {};
  for (const [key, messages] of Object.entries(flat.fieldErrors)) {
    if (messages?.[0]) result[key] = messages[0];
  }
  return { error: "Check the highlighted fields.", fieldErrors: result };
}

function resolveDemoAccount(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "").trim().toUpperCase();

  return email
    ? demoAccounts.find((candidate) => candidate.email === email)
    : demoAccounts.find((candidate) => candidate.role === role);
}

export async function loginAction(_state: LoginState, formData: FormData): Promise<LoginState> {
  const rawIdentifier = formData.get("identifier") ?? formData.get("email");
  const parsed = credentials.safeParse({
    identifier: typeof rawIdentifier === "string" ? rawIdentifier : "",
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter your email or username and password." };
  }

  const user = await authenticate(parsed.data.identifier, parsed.data.password);
  if (!user) {
    return { error: "Incorrect email, username, or password." };
  }
  if (user.role === "MAINTENANCE") {
    return { error: "Maintenance staff sign in on the maintenance login page." };
  }

  await createSession(user.id);
  redirect("/dashboard");
}

export async function maintenanceLoginAction(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const rawIdentifier = formData.get("identifier");
  const parsed = credentials.safeParse({
    identifier: typeof rawIdentifier === "string" ? rawIdentifier : "",
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter your username and password." };
  }

  const user = await authenticate(parsed.data.identifier, parsed.data.password);
  if (!user || user.role !== "MAINTENANCE") {
    return { error: "Incorrect username or password, or this is not a maintenance account." };
  }

  await createSession(user.id);
  redirect("/dashboard");
}

export async function registerAction(
  _state: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return fieldErrors(parsed.error);
  const input = parsed.data;

  try {
    const [emailTaken, usernameTaken] = await Promise.all([
      prisma.user.findFirst({
        where: { email: { equals: input.email, mode: "insensitive" } },
        select: { id: true },
      }),
      prisma.user.findUnique({ where: { username: input.username }, select: { id: true } }),
    ]);

    const conflicts: Record<string, string> = {};
    if (emailTaken) conflicts.email = "An account with this email already exists.";
    if (usernameTaken) conflicts.username = "That username is already taken.";
    if (Object.keys(conflicts).length > 0) {
      return { error: "Choose a different username or email.", fieldErrors: conflicts };
    }

    // Public registration always creates a STUDENT; elevated roles are provisioned separately.
    await prisma.user.create({
      data: {
        name: input.name,
        username: input.username,
        email: input.email,
        passwordHash: hashPassword(input.password),
        role: "STUDENT",
        isActive: true,
      },
    });
  } catch (error) {
    console.error("registerAction failed:", error);

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          error: "That username or email is already in use.",
          fieldErrors: { username: "Try another username.", email: "Try another email." },
        };
      }
      if (error.code === "P2021" || error.code === "P2022") {
        return { error: "The account database is not set up yet. Please apply the database migration and try again." };
      }
      if (error.code === "P1001" || error.code === "P1002" || error.code === "P1008" || error.code === "P1017") {
        return { error: "Registration is unavailable because the account database cannot be reached. Please try again in a moment." };
      }
      return { error: "We could not save your account because of a database error. Please try again." };
    }

    if (error instanceof Prisma.PrismaClientInitializationError) {
      if (/Environment variable not found|DATABASE_URL/i.test(error.message)) {
        return { error: "Registration is unavailable because the database connection is not configured. Please contact the site administrator." };
      }
      return { error: "Registration is unavailable because the account database cannot be reached. Please try again in a moment." };
    }

    return { error: "We could not create your account right now. Please try again." };
  }

  // Send the new account to the login page to sign in themselves.
  redirect("/login?registered=1");
}

export async function demoLoginAction(formData: FormData) {
  if (!demoLoginsEnabled()) redirect("/login?error=demo-unavailable");

  // A demo button must never replace a real authenticated account. Demo
  // previews from inside the app use previewDemoAction, which preserves a
  // signed return pointer to the real account.
  const current = await getSession();
  if (current && !isDemoEmail(current.email)) redirect("/dashboard");

  const account = resolveDemoAccount(formData);
  if (!account) redirect("/login?error=demo-unavailable");

  const user = await prisma.user.findUnique({
    where: { email: account.email },
    select: { id: true, isActive: true },
  });
  if (!user || !user.isActive) redirect("/login?error=demo-unavailable");

  await createSession(user.id);
  redirect("/dashboard");
}

/**
 * Intentional demo preview used from the authenticated sidebar. A real
 * account is remembered in a signed, short-lived cookie so the user can
 * return to their own identity without signing in again.
 */
export async function previewDemoAction(formData: FormData) {
  if (!demoLoginsEnabled()) redirect("/dashboard");

  const account = resolveDemoAccount(formData);
  if (!account) redirect("/dashboard");

  const user = await prisma.user.findUnique({
    where: { email: account.email },
    select: { id: true, isActive: true },
  });
  if (!user || !user.isActive) redirect("/dashboard");

  const current = await getSession();
  if (current && !isDemoEmail(current.email)) {
    await createReturnAccount(current.id);
  }

  await createSession(user.id);
  redirect("/dashboard");
}

export async function returnToAccountAction() {
  const account = await getReturnAccount();
  if (!account) redirect("/login");

  await createSession(account.id);
  await clearReturnAccount();
  redirect("/dashboard");
}

const maintenanceWorkerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter the worker's full name.")
      .max(80, "Keep the name under 80 characters."),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9][a-z0-9._-]{2,29}$/,
        "Use 3-30 lowercase letters, numbers, dots, dashes or underscores.",
      ),
    password: z.string().min(8, "Use at least 8 characters.").max(200),
    confirmPassword: z.string().min(1, "Confirm the password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type CreateWorkerState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  createdUsername?: string;
};

export async function createMaintenanceWorkerAction(
  _state: CreateWorkerState,
  formData: FormData,
): Promise<CreateWorkerState> {
  await requireRole("ADMIN");

  const parsed = maintenanceWorkerSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return fieldErrors(parsed.error);

  const input = parsed.data;
  // The worker signs in with the username; the email is an internal unique key.
  const email = `${input.username}@maintenance.campuspulse.local`;
  const [usernameTaken, emailTaken] = await Promise.all([
    prisma.user.findUnique({ where: { username: input.username }, select: { id: true } }),
    prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
      select: { id: true },
    }),
  ]);

  const conflicts: Record<string, string> = {};
  if (usernameTaken) conflicts.username = "That username is already taken.";
  if (emailTaken) conflicts.username = "That username is already in use.";
  if (Object.keys(conflicts).length > 0) {
    return { error: "Choose a different username.", fieldErrors: conflicts };
  }

  try {
    await prisma.user.create({
      data: {
        name: input.name,
        username: input.username,
        email,
        passwordHash: hashPassword(input.password),
        role: "MAINTENANCE",
      },
    });
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "P2002") {
      return {
        error: "That username is already in use.",
        fieldErrors: { username: "Try another username." },
      };
    }
    console.error("createMaintenanceWorkerAction failed", error);
    return { error: "The worker account could not be created. Please try again." };
  }

  revalidatePath("/admin/maintenance-workers");
  return { createdUsername: input.username };
}

export async function setMaintenanceWorkerActiveAction(formData: FormData) {
  await requireRole("ADMIN");

  const id = String(formData.get("id") ?? "");
  const isActive = formData.get("isActive") === "true";
  if (!id) return;

  const worker = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!worker || worker.role !== "MAINTENANCE") return;

  await prisma.user.update({ where: { id }, data: { isActive } });
  revalidatePath("/admin/maintenance-workers");
}

export async function logoutAction() {
  await clearSession();
  await clearReturnAccount();
  redirect("/login");
}

export type DeleteAccountState = { error?: string };

/**
 * Student self-delete. Accounts with no linked records are removed
 * permanently. Accounts with complaint or other history are deactivated so
 * campus records survive, matching the existing isActive login guard.
 * Seeded demo accounts are never deletable, and only STUDENT sessions can
 * invoke this action.
 */
export async function deleteOwnAccountAction(
  _state: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  if (formData.get("confirm") !== "delete") {
    return { error: "Confirm account deletion to continue." };
  }

  const current = await getSession();
  if (!current) redirect("/login");
  if (current.role !== "STUDENT") redirect("/dashboard");
  if (isDemoEmail(current.email)) return { error: "Demo accounts cannot be deleted." };

  const account = await prisma.user.findUnique({
    where: { id: current.id },
    select: {
      id: true,
      role: true,
      email: true,
      _count: { select: STUDENT_LINK_COUNTS },
    },
  });
  if (!account) redirect("/login");
  if (account.role !== "STUDENT") redirect("/dashboard");
  if (isDemoEmail(account.email)) return { error: "Demo accounts cannot be deleted." };

  const hasRecords = Object.values(account._count).some((count) => count > 0);
  let outcome: "deleted" | "deactivated" = "deleted";

  if (hasRecords) {
    await prisma.user.update({ where: { id: account.id }, data: { isActive: false } });
    outcome = "deactivated";
  } else {
    try {
      await prisma.user.delete({ where: { id: account.id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        // A record was linked between the check and the delete; keep history.
        await prisma.user.update({ where: { id: account.id }, data: { isActive: false } });
        outcome = "deactivated";
      } else if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025")) {
        console.error("deleteOwnAccountAction failed:", error);
        return { error: "We could not delete your account right now. Please try again." };
      }
    }
  }

  await clearSession();
  await clearReturnAccount();
  redirect(`/login?account=${outcome}`);
}
