"use client";

import { useAuthStore } from "@/stores/auth-store";

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const logout = useAuthStore((s) => s.logout);
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const organizations = useAuthStore((s) => s.organizations);
  const setActiveOrgId = useAuthStore((s) => s.setActiveOrgId);

  return {
    user,
    hydrated,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    activeOrgId,
    organizations,
    setActiveOrgId,
  };
}
