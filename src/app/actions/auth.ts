"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { demoUsers } from "@/lib/demo-data";
import { clearSession, createSession, verifyDemoCredentials } from "@/lib/session";

const credentials = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type LoginState = { error?: string };

export async function loginAction(_state: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Enter a valid email and password." };

  const user = verifyDemoCredentials(parsed.data.email, parsed.data.password);
  if (!user) return { error: "Invalid demo credentials. Use a demo account below." };

  await createSession(user.id);
  redirect("/dashboard");
}

export async function demoLoginAction(formData: FormData) {
  const id = String(formData.get("userId") ?? "");
  const user = demoUsers.find((candidate) => candidate.id === id);
  if (!user) redirect("/login?error=invalid-demo");

  await createSession(user.id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}
