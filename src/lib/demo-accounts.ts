import type { Role } from "@/lib/domain";

// Seeded demo accounts. Passwords are set by prisma/seed.ts; no password is
// accepted from the client beyond the sign-in form.
export const demoAccounts: { role: Role; name: string; email: string; title: string }[] = [
  {
    role: "STUDENT",
    name: "Aarav Sharma",
    email: "student@campuspulse.demo",
    title: "B.Tech Computer Science, Year 3",
  },
  {
    role: "ADMIN",
    name: "Meera Iyer",
    email: "admin@campuspulse.demo",
    title: "Campus Operations Administrator",
  },
  {
    role: "MAINTENANCE",
    name: "Ravi Kumar",
    email: "staff@campuspulse.demo",
    title: "Maintenance Technician – Electrical",
  },
  {
    role: "MAINTENANCE",
    name: "Imran Sheikh",
    email: "plumbing@campuspulse.demo",
    title: "Maintenance Technician – Plumbing & Water",
  },
  {
    role: "MAINTENANCE",
    name: "Priya Nair",
    email: "housekeeping@campuspulse.demo",
    title: "Maintenance Technician – Housekeeping",
  },
];

export const DEMO_PASSWORD = "Campus@2026";
