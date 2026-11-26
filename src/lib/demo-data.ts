// Clearly labeled demo data for Phase 1. Phase 2+ replaces these reads with Prisma queries.
export type Role = "STUDENT" | "ADMIN" | "MAINTENANCE";

export type IssueStatus =
  | "REPORTED"
  | "UNDER_REVIEW"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED";

export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type DemoUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  title: string;
  detail: string;
};

export type DemoIssue = {
  complaintId: string;
  title: string;
  category: string;
  priority: Priority;
  status: IssueStatus;
  location: string;
  reportedBy: string;
  reportedAt: string;
};

export type DemoItem = {
  id: string;
  name: string;
  category: string;
  color: string;
  location: string;
  date: string;
  status: string;
};

export type DemoMatch = {
  id: string;
  lost: string;
  found: string;
  score: number;
  reasons: string[];
  location: string;
};

export type DemoActivity = {
  id: string;
  text: string;
  time: string;
  kind: "issue" | "item" | "match" | "user";
};

// One shared demo password, used only by the Phase 1 demo login.
export const DEMO_PASSWORD = "Campus@2026";

export const demoUsers: DemoUser[] = [
  {
    id: "demo-student-01",
    name: "Aarav Sharma",
    email: "student@campuspulse.demo",
    role: "STUDENT",
    title: "B.Tech Computer Science, Year 3",
    detail: "Student ID: CS20230042",
  },
  {
    id: "demo-admin-01",
    name: "Meera Iyer",
    email: "admin@campuspulse.demo",
    role: "ADMIN",
    title: "Campus Operations Administrator",
    detail: "Access: all issues, claims, analytics",
  },
  {
    id: "demo-staff-01",
    name: "Ravi Kumar",
    email: "staff@campuspulse.demo",
    role: "MAINTENANCE",
    title: "Maintenance Technician – Electrical",
    detail: "Assigned work queue",
  },
];

export const demoIssues: DemoIssue[] = [
  {
    complaintId: "CP-2611-001",
    title: "Tube light flickering in Block A corridor",
    category: "Electrical",
    priority: "HIGH",
    status: "IN_PROGRESS",
    location: "Block A · 2nd Floor",
    reportedBy: "Aarav Sharma",
    reportedAt: "24 Nov 2026",
  },
  {
    complaintId: "CP-2611-002",
    title: "Water leakage near library stairwell",
    category: "Plumbing",
    priority: "CRITICAL",
    status: "ASSIGNED",
    location: "Central Library · Ground Floor",
    reportedBy: "Sana Qureshi",
    reportedAt: "23 Nov 2026",
  },
  {
    complaintId: "CP-2611-003",
    title: "Dustbins overflowing near canteen entrance",
    category: "Cleanliness",
    priority: "MEDIUM",
    status: "UNDER_REVIEW",
    location: "Canteen · Main Entrance",
    reportedBy: "Kabir Menon",
    reportedAt: "23 Nov 2026",
  },
  {
    complaintId: "CP-2611-004",
    title: "Broken chair in Study Room 3",
    category: "Furniture",
    priority: "LOW",
    status: "REPORTED",
    location: "Central Library · Study Room 3",
    reportedBy: "Aarav Sharma",
    reportedAt: "22 Nov 2026",
  },
  {
    complaintId: "CP-2611-005",
    title: "Wi-Fi dead zone in Hostel B common room",
    category: "Wi-Fi / Network",
    priority: "MEDIUM",
    status: "IN_PROGRESS",
    location: "Hostel B · Common Room",
    reportedBy: "Isha Rathee",
    reportedAt: "21 Nov 2026",
  },
  {
    complaintId: "CP-2611-006",
    title: "Cracked tile near administrative block ramp",
    category: "Infrastructure",
    priority: "HIGH",
    status: "RESOLVED",
    location: "Admin Block · Ramp",
    reportedBy: "Nikhil Rao",
    reportedAt: "18 Nov 2026",
  },
  {
    complaintId: "CP-2611-007",
    title: "Flickering projector in Seminar Hall 2",
    category: "Electrical",
    priority: "MEDIUM",
    status: "RESOLVED",
    location: "Block C · Seminar Hall 2",
    reportedBy: "Meera Iyer",
    reportedAt: "15 Nov 2026",
  },
  {
    complaintId: "CP-2611-008",
    title: "Leaking tap in boys' hostel washroom",
    category: "Plumbing",
    priority: "HIGH",
    status: "ASSIGNED",
    location: "Hostel A · Washroom 2",
    reportedBy: "Arjun Nair",
    reportedAt: "25 Nov 2026",
  },
];

export const demoLostItems: DemoItem[] = [
  {
    id: "LF-1042",
    name: "Black wireless earphones",
    category: "Electronics",
    color: "Black",
    location: "Central Library",
    date: "25 Nov 2026, 11:20 AM",
    status: "Potential Match",
  },
  {
    id: "LF-1041",
    name: "Student ID card",
    category: "ID card",
    color: "Blue",
    location: "Block A · Corridor",
    date: "24 Nov 2026, 02:10 PM",
    status: "Lost",
  },
  {
    id: "LF-1039",
    name: "Steel water bottle",
    category: "Personal item",
    color: "Silver",
    location: "Canteen",
    date: "22 Nov 2026, 01:05 PM",
    status: "Returned",
  },
];

export const demoFoundItems: DemoItem[] = [
  {
    id: "FD-0871",
    name: "Black earbuds case",
    category: "Electronics",
    color: "Black",
    location: "Library entrance",
    date: "25 Nov 2026, 11:45 AM",
    status: "Found",
  },
  {
    id: "FD-0869",
    name: "Set of keys with blue tag",
    category: "Keys",
    color: "Silver / Blue",
    location: "Hostel B · Common Room",
    date: "24 Nov 2026, 05:30 PM",
    status: "Found",
  },
];

export const demoMatches: DemoMatch[] = [
  {
    id: "M-301",
    lost: "Black wireless earphones",
    found: "Black earbuds case",
    score: 92,
    reasons: ["Similar item type", "Same color", "Nearby locations", "Close reporting times"],
    location: "Central Library",
  },
  {
    id: "M-299",
    lost: "Blue notebook",
    found: "Blue diary",
    score: 68,
    reasons: ["Similar description", "Same color", "Nearby locations"],
    location: "Block C",
  },
];

export const demoActivity: DemoActivity[] = [
  { id: "a1", text: "Ravi Kumar started work on CP-2611-001", time: "12 min ago", kind: "issue" },
  { id: "a2", text: "Potential match found for black wireless earphones", time: "38 min ago", kind: "match" },
  { id: "a3", text: "CP-2611-008 assigned to Ravi Kumar", time: "2 hours ago", kind: "issue" },
  { id: "a4", text: "Steel water bottle marked as returned", time: "Yesterday", kind: "item" },
  { id: "a5", text: "New student account created: Isha Rathee", time: "Yesterday", kind: "user" },
];

export const issuesByCategory = [
  { label: "Electrical", count: 3, share: 38 },
  { label: "Plumbing", count: 2, share: 25 },
  { label: "Cleanliness", count: 1, share: 12 },
  { label: "Furniture", count: 1, share: 12 },
  { label: "Wi-Fi / Network", count: 1, share: 12 },
  { label: "Infrastructure", count: 1, share: 12 },
];
