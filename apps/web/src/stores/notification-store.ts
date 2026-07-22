"use client";

import { create } from "zustand";

export type NotificationPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";
export type NotificationChannel = "IN_APP" | "EMAIL" | "PUSH" | "SLACK";

export interface AppNotification {
  id: string;
  title: string;
  body?: string;
  channel: NotificationChannel;
  priority: NotificationPriority;
  read: boolean;
  actionUrl?: string;
  entityType?: string;
  entityId?: string;
  createdAt: string;
}

interface NotificationFilters {
  unreadOnly: boolean;
  channel: NotificationChannel | null;
  priority: NotificationPriority | null;
}

interface NotificationState {
  items: AppNotification[];
  filters: NotificationFilters;
  isPanelOpen: boolean;
  isLoading: boolean;
  toastQueue: AppNotification[];

  setItems: (items: AppNotification[]) => void;
  addNotification: (n: AppNotification) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  dismiss: (id: string) => void;
  setFilters: (patch: Partial<NotificationFilters>) => void;
  togglePanel: () => void;
  setPanelOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  enqueueToast: (n: AppNotification) => void;
  dequeueToast: () => AppNotification | undefined;

  unreadCount: () => number;
  filteredItems: () => AppNotification[];
  groupedByDate: () => Record<string, AppNotification[]>;
}

const defaultFilters: NotificationFilters = {
  unreadOnly: false,
  channel: null,
  priority: null,
};

function dateGroupKey(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  items: [],
  filters: { ...defaultFilters },
  isPanelOpen: false,
  isLoading: false,
  toastQueue: [],

  setItems: (items) => set({ items }),
  addNotification: (n) =>
    set((s) => ({
      items: [n, ...s.items],
      toastQueue: n.priority === "URGENT" || n.priority === "HIGH" ? [...s.toastQueue, n] : s.toastQueue,
    })),

  markRead: (id) =>
    set((s) => ({
      items: s.items.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),

  markAllRead: () => set((s) => ({ items: s.items.map((n) => ({ ...n, read: true })) })),

  dismiss: (id) => set((s) => ({ items: s.items.filter((n) => n.id !== id) })),

  setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
  togglePanel: () => set((s) => ({ isPanelOpen: !s.isPanelOpen })),
  setPanelOpen: (isPanelOpen) => set({ isPanelOpen }),
  setLoading: (isLoading) => set({ isLoading }),

  enqueueToast: (n) => set((s) => ({ toastQueue: [...s.toastQueue, n] })),
  dequeueToast: () => {
    const [first, ...rest] = get().toastQueue;
    set({ toastQueue: rest });
    return first;
  },

  unreadCount: () => get().items.filter((n) => !n.read).length,

  filteredItems: () => {
    const { items, filters } = get();
    return items.filter((n) => {
      if (filters.unreadOnly && n.read) return false;
      if (filters.channel && n.channel !== filters.channel) return false;
      if (filters.priority && n.priority !== filters.priority) return false;
      return true;
    });
  },

  groupedByDate: () => {
    const groups: Record<string, AppNotification[]> = {};
    for (const n of get().filteredItems()) {
      const key = dateGroupKey(n.createdAt);
      if (!groups[key]) groups[key] = [];
      groups[key].push(n);
    }
    return groups;
  },
}));
