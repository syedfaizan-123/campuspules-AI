import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";

// Safe administrator provisioning outside the demo seed and public registration.
// Usage (PowerShell):
//   $env:ADMIN_NAME="..."; $env:ADMIN_EMAIL="..."; $env:ADMIN_USERNAME="..."; $env:ADMIN_PASSWORD="..."; npm run admin:create

const prisma = new PrismaClient();
const USERNAME = /^[a-z0-9][a-z0-9._-]{2,29}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}. Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_USERNAME and ADMIN_PASSWORD.`);
  return value;
}

async function main() {
  const name = required("ADMIN_NAME");
  const email = required("ADMIN_EMAIL").toLowerCase();
  const username = required("ADMIN_USERNAME").toLowerCase();
  const password = required("ADMIN_PASSWORD");

  if (name.length < 2 || name.length > 80) throw new Error("ADMIN_NAME must be 2-80 characters.");
  if (!EMAIL.test(email)) throw new Error("ADMIN_EMAIL is not a valid email address.");
  if (!USERNAME.test(username)) {
    throw new Error("ADMIN_USERNAME must be 3-30 characters: lowercase letters, numbers, dots, dashes or underscores.");
  }
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters and include a letter and a number.");
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { email: true },
  });
  if (existing) {
    throw new Error(
      `An account already exists with that ${existing.email === email ? "email" : "username"}. Nothing was changed.`,
    );
  }

  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  const user = await prisma.user.create({
    data: { name, email, username, role: "ADMIN", passwordHash: `scrypt$${salt}$${hash}` },
    select: { username: true, email: true },
  });
  console.log(`Administrator created: @${user.username} (${user.email}). You can now sign in with username or email.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
