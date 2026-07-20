"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authApi } from "@/lib/api";
import {
  clearAuthStorage,
  persistUser,
  readPersistedUser,
  setTokens,
} from "@/lib/auth";
import type { Organization, User } from "@/types";

interface AuthState {
  user: User | null;
  organizations: Organization[];
  activeOrgId: string | null;
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  setUser: (user: User | null) => void;
  setOrganizations: (orgs: Organization[]) => void;
  setActiveOrgId: (id: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    organizationName: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  bootstrap: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      organizations: [],
      activeOrgId: null,
      hydrated: false,
      setHydrated: (value) => set({ hydrated: value }),
      setUser: (user) => {
        if (user) persistUser(user);
        set({
          user,
          activeOrgId: user?.organizationId ?? get().activeOrgId,
          organizations: user?.organization
            ? [user.organization]
            : get().organizations,
        });
      },
      setOrganizations: (organizations) => set({ organizations }),
      setActiveOrgId: (activeOrgId) => set({ activeOrgId }),
      login: async (email, password) => {
        const result = await authApi.login(email, password);
        setTokens(result.tokens);
        persistUser(result.user);
        set({
          user: result.user,
          activeOrgId: result.user.organizationId,
          organizations: result.user.organization ? [result.user.organization] : [],
        });
      },
      register: async (payload) => {
        const result = await authApi.register(payload);
        setTokens(result.tokens);
        persistUser(result.user);
        set({
          user: result.user,
          activeOrgId: result.user.organizationId,
          organizations: result.user.organization ? [result.user.organization] : [],
        });
      },
      logout: async () => {
        try {
          await authApi.logout();
        } catch {
          // ignore network failures on logout
        } finally {
          clearAuthStorage();
          set({ user: null, activeOrgId: null, organizations: [] });
        }
      },
      bootstrap: () => {
        const user = readPersistedUser();
        if (user) {
          set({
            user,
            activeOrgId: user.organizationId,
            organizations: user.organization ? [user.organization] : [],
          });
        }
        set({ hydrated: true });
      },
    }),
    {
      name: "getero-auth",
      partialize: (state) => ({
        activeOrgId: state.activeOrgId,
        organizations: state.organizations,
      }),
      onRehydrateStorage: () => (state) => {
        state?.bootstrap();
        state?.setHydrated(true);
      },
    },
  ),
);
