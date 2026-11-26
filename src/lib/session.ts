import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { DEMO_PASSWORD, demoUsers, type DemoUser, type Role } from "@/lib/demo-data";

const COOKIE = "campuspulse_session";
// shortcut: dev-only fallback secret; set SESSION_SECRET in any deployed environment.
const SECRET = process.env.SESSION_SECRET ?? "campuspulse-demo-secret-change-me";

function sign(value: string) {
  const payload = Buffer.from(value).toString("base64url");
  const mac = createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${mac}`;
}

function read(token?: string) {
  if (!token) return null;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return null;
  const expected = createHmac("sha256", SECRET).update(payload).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return Buffer.from(payload, "base64url").toString("utf8");
}

export async function createSession(userId: string) {
  const store = await cookies();
  store.set(COOKIE, sign(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getSession(): Promise<DemoUser | null> {
  const store = await cookies();
  const userId = read(store.get(COOKIE)?.value);
  // Role is looked up server-side from the signed user id; never trust a role in the cookie.
  return demoUsers.find((user) => user.id === userId) ?? null;
}

export async function requireUser() {
  const user = await getSession();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(role: Role) {
  const user = await requireUser();
  if (user.role !== role) redirect("/dashboard");
  return user;
}

export function verifyDemoCredentials(email: string, password: string) {
  const user = demoUsers.find((candidate) => candidate.email === email.trim().toLowerCase());
  if (!user) return null;
  const a = Buffer.from(password);
  const b = Buffer.from(DEMO_PASSWORD);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return user;
}
