/**
 * Client-side permission guard utilities for Getero web app.
 * Mirrors server RBAC matrix; used for conditional UI rendering.
 */

export type Permission =
  | "crm:read"
  | "crm:write"
  | "crm:delete"
  | "hrm:read"
  | "hrm:write"
  | "projects:read"
  | "projects:write"
  | "education:read"
  | "education:write"
  | "billing:read"
  | "billing:write"
  | "analytics:read"
  | "analytics:write"
  | "ai:read"
  | "ai:write"
  | "admin:read"
  | "admin:write"
  | "files:read"
  | "files:write"
  | "notifications:read"
  | "notifications:write";

export type Role =
  | "owner"
  | "admin"
  | "manager"
  | "member"
  | "viewer"
  | "billing_admin"
  | "hr_admin"
  | "sales_rep";

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  owner: [
    "crm:read", "crm:write", "crm:delete",
    "hrm:read", "hrm:write",
    "projects:read", "projects:write",
    "education:read", "education:write",
    "billing:read", "billing:write",
    "analytics:read", "analytics:write",
    "ai:read", "ai:write",
    "admin:read", "admin:write",
    "files:read", "files:write",
    "notifications:read", "notifications:write",
  ],
  admin: [
    "crm:read", "crm:write", "crm:delete",
    "hrm:read", "hrm:write",
    "projects:read", "projects:write",
    "education:read", "education:write",
    "billing:read",
    "analytics:read", "analytics:write",
    "ai:read", "ai:write",
    "admin:read", "admin:write",
    "files:read", "files:write",
    "notifications:read", "notifications:write",
  ],
  manager: [
    "crm:read", "crm:write",
    "hrm:read",
    "projects:read", "projects:write",
    "education:read", "education:write",
    "analytics:read",
    "ai:read", "ai:write",
    "files:read", "files:write",
    "notifications:read", "notifications:write",
  ],
  member: [
    "crm:read",
    "hrm:read",
    "projects:read", "projects:write",
    "education:read", "education:write",
    "analytics:read",
    "ai:read",
    "files:read", "files:write",
    "notifications:read", "notifications:write",
  ],
  viewer: [
    "crm:read",
    "hrm:read",
    "projects:read",
    "education:read",
    "analytics:read",
    "files:read",
    "notifications:read",
  ],
  billing_admin: [
    "billing:read", "billing:write",
    "crm:read",
    "analytics:read",
    "notifications:read",
  ],
  hr_admin: [
    "hrm:read", "hrm:write",
    "analytics:read",
    "notifications:read", "notifications:write",
  ],
  sales_rep: [
    "crm:read", "crm:write",
    "projects:read",
    "education:read",
    "ai:read",
    "analytics:read",
    "files:read",
    "notifications:read", "notifications:write",
  ],
};

export interface UserPermissions {
  roles: Role[];
  extraPermissions?: Permission[];
  deniedPermissions?: Permission[];
}

export function resolvePermissions(user: UserPermissions): Set<Permission> {
  const perms = new Set<Permission>();
  for (const role of user.roles) {
    for (const p of ROLE_PERMISSIONS[role] ?? []) {
      perms.add(p);
    }
  }
  for (const p of user.extraPermissions ?? []) {
    perms.add(p);
  }
  for (const p of user.deniedPermissions ?? []) {
    perms.delete(p);
  }
  return perms;
}

export function hasPermission(user: UserPermissions, permission: Permission): boolean {
  return resolvePermissions(user).has(permission);
}

export function hasAnyPermission(user: UserPermissions, permissions: Permission[]): boolean {
  const resolved = resolvePermissions(user);
  return permissions.some((p) => resolved.has(p));
}

export function hasAllPermissions(user: UserPermissions, permissions: Permission[]): boolean {
  const resolved = resolvePermissions(user);
  return permissions.every((p) => resolved.has(p));
}

export function canAccessRoute(user: UserPermissions, route: string): boolean {
  const routePermissions: Record<string, Permission[]> = {
    "/dashboard": [],
    "/crm": ["crm:read"],
    "/crm/pipeline": ["crm:read"],
    "/hr": ["hrm:read"],
    "/hr/employees": ["hrm:read"],
    "/hr/leave": ["hrm:read"],
    "/projects": ["projects:read"],
    "/education": ["education:read"],
    "/billing": ["billing:read"],
    "/analytics": ["analytics:read"],
    "/ai": ["ai:read"],
    "/settings": ["admin:read"],
    "/files": ["files:read"],
    "/notifications": ["notifications:read"],
  };

  const required = routePermissions[route];
  if (!required || required.length === 0) return true;
  return hasAnyPermission(user, required);
}

export function filterNavItems<T extends { href: string }>(
  items: T[],
  user: UserPermissions,
): T[] {
  return items.filter((item) => canAccessRoute(user, item.href));
}

export function getHighestRole(roles: Role[]): Role {
  const hierarchy: Role[] = ["owner", "admin", "manager", "billing_admin", "hr_admin", "sales_rep", "member", "viewer"];
  for (const r of hierarchy) {
    if (roles.includes(r)) return r;
  }
  return "viewer";
}

export function isAdmin(user: UserPermissions): boolean {
  return hasAnyPermission(user, ["admin:read", "admin:write"]);
}

export interface GuardResult {
  allowed: boolean;
  reason?: string;
}

export function guardAction(
  user: UserPermissions,
  permission: Permission,
  actionLabel?: string,
): GuardResult {
  if (hasPermission(user, permission)) {
    return { allowed: true };
  }
  return {
    allowed: false,
    reason: `You do not have permission to ${actionLabel ?? "perform this action"}. Required: ${permission}`,
  };
}

export function guardFeature(
  user: UserPermissions,
  feature: keyof typeof FEATURE_PERMISSIONS,
): GuardResult {
  const perms = FEATURE_PERMISSIONS[feature];
  if (hasAnyPermission(user, perms)) {
    return { allowed: true };
  }
  return { allowed: false, reason: `Feature "${feature}" requires one of: ${perms.join(", ")}` };
}

const FEATURE_PERMISSIONS = {
  exportData: ["analytics:read", "crm:read", "admin:read"] as Permission[],
  manageUsers: ["admin:write"] as Permission[],
  manageBilling: ["billing:write"] as Permission[],
  manageIntegrations: ["admin:write"] as Permission[],
  runAiAgents: ["ai:write"] as Permission[],
  deleteRecords: ["crm:delete", "admin:write"] as Permission[],
  viewAuditLogs: ["admin:read"] as Permission[],
  manageWorkflows: ["ai:write", "admin:write"] as Permission[],
};
