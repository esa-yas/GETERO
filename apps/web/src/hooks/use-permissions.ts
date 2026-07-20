"use client";

import { useAuthStore } from "@/stores/auth-store";
import type { Permission, Role } from "@/types";

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  owner: [
    "crm:read",
    "crm:write",
    "hr:read",
    "hr:write",
    "projects:read",
    "projects:write",
    "education:read",
    "education:write",
    "analytics:read",
    "ai:use",
    "settings:manage",
    "org:manage",
  ],
  admin: [
    "crm:read",
    "crm:write",
    "hr:read",
    "hr:write",
    "projects:read",
    "projects:write",
    "education:read",
    "education:write",
    "analytics:read",
    "ai:use",
    "settings:manage",
  ],
  manager: [
    "crm:read",
    "crm:write",
    "hr:read",
    "projects:read",
    "projects:write",
    "education:read",
    "analytics:read",
    "ai:use",
  ],
  member: [
    "crm:read",
    "hr:read",
    "projects:read",
    "projects:write",
    "education:read",
    "education:write",
    "ai:use",
  ],
  viewer: ["crm:read", "hr:read", "projects:read", "education:read", "analytics:read"],
};

export function usePermissions() {
  const user = useAuthStore((s) => s.user);

  const permissions = user?.permissions?.length
    ? user.permissions
    : user
      ? ROLE_PERMISSIONS[user.role]
      : [];

  function can(permission: Permission) {
    return permissions.includes(permission);
  }

  function canAny(...required: Permission[]) {
    return required.some((p) => permissions.includes(p));
  }

  function canAll(...required: Permission[]) {
    return required.every((p) => permissions.includes(p));
  }

  return { permissions, can, canAny, canAll, role: user?.role ?? null };
}
