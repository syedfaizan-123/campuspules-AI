import "server-only";

import type {
  IssueCategory,
  IssueStatus,
  Prisma,
  Priority,
  Role,
} from "@prisma/client";

import {
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
  PRIORITIES,
} from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/session";

export const issueSummaryInclude = {
  reportedBy: { select: { id: true, name: true, username: true } },
  assignedTo: { select: { id: true, name: true } },
  department: { select: { id: true, name: true } },
  location: { select: { lat: true, lng: true } },
  images: {
    where: { kind: "REPORT" },
    select: { id: true, mimeType: true },
    orderBy: { createdAt: "asc" },
    take: 1,
  },
  assignments: {
    select: {
      id: true,
      assigneeType: true,
      externalName: true,
      staff: { select: { id: true, name: true, email: true } },
      dueDate: true,
      status: true,
    },
    orderBy: { createdAt: "desc" },
    take: 1,
  },
} satisfies Prisma.IssueInclude;

export const issueDetailInclude = {
  reportedBy: { select: { id: true, name: true, username: true, email: true } },
  assignedTo: { select: { id: true, name: true, email: true } },
  department: { select: { id: true, name: true, slug: true } },
  location: {
    select: { id: true, name: true, block: true, building: true, floor: true, room: true },
  },
  images: {
    select: { id: true, kind: true, mimeType: true, size: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  },
  updates: {
    select: {
      id: true,
      fromStatus: true,
      status: true,
      note: true,
      isInternal: true,
      createdAt: true,
      actor: { select: { id: true, name: true, role: true } },
    },
    orderBy: { createdAt: "asc" },
  },
  assignments: {
    select: {
      id: true,
      assigneeType: true,
      externalName: true,
      externalPhone: true,
      externalEmail: true,
      externalOrganization: true,
      status: true,
      dueDate: true,
      workNotes: true,
      completedAt: true,
      createdAt: true,
      staff: { select: { id: true, name: true, email: true } },
      assignedBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  },
} satisfies Prisma.IssueInclude;

export type IssueSummary = Prisma.IssueGetPayload<{ include: typeof issueSummaryInclude }>;
export type IssueDetail = Prisma.IssueGetPayload<{ include: typeof issueDetailInclude }>;

export type IssueQuery = {
  q?: string;
  status?: string;
  priority?: string;
  category?: string;
  building?: string;
  department?: string;
  from?: string;
  to?: string;
  view?: string;
};

function enumValue<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

function parseDate(value: string | undefined, endOfDay = false) {
  if (!value) return undefined;
  const date = new Date(`${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

const ACTIVE_STATUSES: IssueStatus[] = [
  "REPORTED",
  "UNDER_REVIEW",
  "APPROVED",
  "ASSIGNED",
  "IN_PROGRESS",
  "ON_HOLD",
];

function viewFilter(view: string | undefined, role: Role): Prisma.IssueWhereInput {
  if (role === "ADMIN") {
    switch (view) {
      case "pending":
        return { status: { in: ["REPORTED", "UNDER_REVIEW"] } };
      case "new":
        return { status: "REPORTED" };
      case "review":
        return { status: "UNDER_REVIEW" };
      case "high":
        return {
          priority: { in: ["HIGH", "CRITICAL"] },
          status: { notIn: ["RESOLVED", "REJECTED"] },
        };
      case "approved":
        return { status: "APPROVED" };
      case "assigned":
        return { status: "ASSIGNED" };
      case "active":
        return { status: { in: ["ASSIGNED", "IN_PROGRESS", "ON_HOLD"] } };
      case "resolved":
        return { status: "RESOLVED" };
      case "rejected":
        return { status: "REJECTED" };
      default:
        return {};
    }
  }

  if (role === "MAINTENANCE") {
    switch (view) {
      case "new":
        return { status: "ASSIGNED" };
      case "active":
        return { status: { in: ["IN_PROGRESS", "ON_HOLD"] } };
      case "done":
        return { status: "RESOLVED" };
      default:
        return {};
    }
  }

  switch (view) {
    case "open":
      return { status: { in: ACTIVE_STATUSES } };
    case "resolved":
      return { status: "RESOLVED" };
    default:
      return {};
  }
}

export function buildIssueWhere(
  query: IssueQuery,
  role: Role,
  userId: string,
): Prisma.IssueWhereInput {
  const and: Prisma.IssueWhereInput[] = [];

  if (role === "STUDENT") and.push({ reportedById: userId });
  if (role === "MAINTENANCE") and.push({ assignedToId: userId });

  const view = viewFilter(query.view, role);
  if (Object.keys(view).length > 0) and.push(view);

  const status = enumValue<IssueStatus>(query.status, ISSUE_STATUSES);
  if (status) and.push({ status });

  const priority = enumValue<Priority>(query.priority, PRIORITIES);
  if (priority) and.push({ priority });

  const category = enumValue<IssueCategory>(query.category, ISSUE_CATEGORIES);
  if (category) and.push({ category });

  if (query.building) and.push({ building: query.building });
  if (query.department) and.push({ departmentId: query.department });

  const q = query.q?.trim();
  if (q) {
    and.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { complaintId: { contains: q, mode: "insensitive" } },
        { building: { contains: q, mode: "insensitive" } },
        { area: { contains: q, mode: "insensitive" } },
      ],
    });
  }

  const from = parseDate(query.from);
  const to = parseDate(query.to, true);
  if (from || to) {
    and.push({ createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } });
  }

  return and.length > 0 ? { AND: and } : {};
}

export function getIssues(query: IssueQuery, user: SessionUser, take = 60) {
  return prisma.issue.findMany({
    where: buildIssueWhere(query, user.role, user.id),
    include: issueSummaryInclude,
    orderBy: [{ createdAt: "desc" }],
    take,
  });
}

export function getIssueCount(query: IssueQuery, user: SessionUser) {
  return prisma.issue.count({
    where: buildIssueWhere(query, user.role, user.id),
  });
}

/**
 * Role-scoped detail lookup. Students only see their own reports, staff only
 * their current assignment, admins everything. Internal updates are removed
 * before the record leaves the server for non-admin roles.
 */
export async function getIssueForUser(issueId: string, user: SessionUser) {
  const include = {
    ...issueDetailInclude,
    updates: {
      ...issueDetailInclude.updates,
      where: user.role === "ADMIN" ? undefined : { isInternal: false },
    },
  } satisfies Prisma.IssueInclude;

  const issue = await prisma.issue.findUnique({ where: { id: issueId }, include });
  if (!issue) return null;
  if (user.role === "ADMIN") return issue;
  if (user.role === "STUDENT") return issue.reportedById === user.id ? issue : null;
  return issue.assignedToId === user.id ? issue : null;
}

export async function getBuildings() {
  const rows = await prisma.issue.findMany({
    distinct: ["building"],
    select: { building: true },
    orderBy: { building: "asc" },
  });
  return rows.map((row) => row.building).filter(Boolean);
}

export async function getCampusBuildings() {
  const [locations, issues] = await Promise.all([
    prisma.campusLocation.findMany({ distinct: ["building"], select: { building: true } }),
    prisma.issue.findMany({ distinct: ["building"], select: { building: true } }),
  ]);
  return [
    ...new Set(
      [...locations, ...issues]
        .map((row) => row.building)
        .filter((building): building is string => Boolean(building)),
    ),
  ].sort((a, b) => a.localeCompare(b));
}

export function getDepartments() {
  return prisma.department.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
}

export function getMaintenanceStaff() {
  return prisma.user.findMany({
    where: { role: "MAINTENANCE", isActive: true },
    select: { id: true, name: true, email: true, departmentId: true },
    orderBy: { name: "asc" },
  });
}

export async function getStudentStats(userId: string) {
  const [total, open, resolved, awaitingReview, groups] = await Promise.all([
    prisma.issue.count({ where: { reportedById: userId } }),
    prisma.issue.count({ where: { reportedById: userId, status: { in: ACTIVE_STATUSES } } }),
    prisma.issue.count({ where: { reportedById: userId, status: "RESOLVED" } }),
    prisma.issue.count({
      where: { reportedById: userId, status: { in: ["REPORTED", "UNDER_REVIEW"] } },
    }),
    prisma.issue.groupBy({
      by: ["status"],
      where: { reportedById: userId },
      _count: { _all: true },
    }),
  ]);

  return {
    total,
    open,
    resolved,
    awaitingReview,
    byStatus: Object.fromEntries(groups.map((group) => [group.status, group._count._all])) as
      Partial<Record<IssueStatus, number>>,
  };
}

export async function getAdminStats() {
  const [total, open, highPriority, resolved, resolvedThisMonth, groups, categories, buildings] =
    await Promise.all([
      prisma.issue.count(),
      prisma.issue.count({ where: { status: { in: ACTIVE_STATUSES } } }),
      prisma.issue.count({
        where: {
          priority: { in: ["HIGH", "CRITICAL"] },
          status: { notIn: ["RESOLVED", "REJECTED"] },
        },
      }),
      prisma.issue.count({ where: { status: "RESOLVED" } }),
      prisma.issue.count({
        where: {
          status: "RESOLVED",
          resolvedAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
        },
      }),
      prisma.issue.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.issue.groupBy({
        by: ["category"],
        where: { status: { in: ACTIVE_STATUSES } },
        _count: { _all: true },
      }),
      prisma.issue.groupBy({
        by: ["building"],
        where: { status: { in: ACTIVE_STATUSES } },
        _count: { _all: true },
      }),
    ]);

  const resolvedRows = await prisma.issue.findMany({
    where: { status: "RESOLVED", resolvedAt: { not: null } },
    select: { createdAt: true, resolvedAt: true },
  });

  const avgResolutionHours =
    resolvedRows.length === 0
      ? null
      : resolvedRows.reduce(
          (sum, row) => sum + (row.resolvedAt!.getTime() - row.createdAt.getTime()),
          0,
        ) /
        resolvedRows.length /
        3_600_000;

  return {
    total,
    open,
    highPriority,
    resolved,
    resolvedThisMonth,
    avgResolutionHours,
    byStatus: Object.fromEntries(groups.map((group) => [group.status, group._count._all])) as
      Partial<Record<IssueStatus, number>>,
    byCategory: Object.fromEntries(
      categories.map((group) => [group.category, group._count._all]),
    ) as Partial<Record<IssueCategory, number>>,
    byBuilding: buildings
      .map((group) => ({ building: group.building, count: group._count._all }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
  };
}

export async function getStaffStats(userId: string) {
  const now = new Date();
  const [assigned, inProgress, onHold, resolved, groups, overdue] = await Promise.all([
    prisma.issue.count({ where: { assignedToId: userId, status: "ASSIGNED" } }),
    prisma.issue.count({ where: { assignedToId: userId, status: "IN_PROGRESS" } }),
    prisma.issue.count({ where: { assignedToId: userId, status: "ON_HOLD" } }),
    prisma.issue.count({ where: { assignedToId: userId, status: "RESOLVED" } }),
    prisma.issue.groupBy({
      by: ["status"],
      where: { assignedToId: userId },
      _count: { _all: true },
    }),
    prisma.issue.count({
      where: {
        assignedToId: userId,
        status: { in: ["ASSIGNED", "IN_PROGRESS", "ON_HOLD"] },
        assignments: { some: { dueDate: { lt: now } } },
      },
    }),
  ]);

  return {
    assigned,
    inProgress,
    onHold,
    resolved,
    overdue,
    byStatus: Object.fromEntries(groups.map((group) => [group.status, group._count._all])) as
      Partial<Record<IssueStatus, number>>,
  };
}

export function getStudentRecent(userId: string, take = 5) {
  return prisma.issue.findMany({
    where: { reportedById: userId },
    include: issueSummaryInclude,
    orderBy: { createdAt: "desc" },
    take,
  });
}

export function getStaffTasks(userId: string, take = 8) {
  return prisma.issue.findMany({
    where: {
      assignedToId: userId,
      status: { in: ["ASSIGNED", "IN_PROGRESS", "ON_HOLD"] },
    },
    include: issueSummaryInclude,
    orderBy: [{ priority: "desc" }, { createdAt: "asc" }],
    take,
  });
}
