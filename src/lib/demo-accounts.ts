import type { Role } from "@/lib/domain";

// Seeded demo accounts. Passwords are set by prisma/seed.ts; no password is
// accepted from the client beyond the sign-in form.
export const demoAccounts: {
  role: Role;
  name: string;
  username: string;
  email: string;
  title: string;
}[] = [
  {
    role: "STUDENT",
    name: "Aarav Sharma",
    username: "student",
    email: "student@campuspulse.demo",
    title: "B.Tech Computer Science, Year 3",
  },
  {
    role: "ADMIN",
    name: "Meera Iyer",
    username: "admin",
    email: "admin@campuspulse.demo",
    title: "Campus Operations Administrator",
  },
  {
    role: "MAINTENANCE",
    name: "Ravi Kumar",
    username: "staff",
    email: "staff@campuspulse.demo",
    title: "Maintenance Technician – Electrical",
  },
  {
    role: "MAINTENANCE",
    name: "Imran Sheikh",
    username: "plumbing",
    email: "plumbing@campuspulse.demo",
    title: "Maintenance Technician – Plumbing & Water",
  },
  {
    role: "MAINTENANCE",
    name: "Priya Nair",
    username: "housekeeping",
    email: "housekeeping@campuspulse.demo",
    title: "Maintenance Technician – Housekeeping",
  },
];

export const DEMO_PASSWORD = "Campus@2026";
