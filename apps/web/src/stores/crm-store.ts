"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type DealStage = "discovery" | "qualified" | "proposal" | "negotiation" | "closed";

export interface PipelineDeal {
  id: string;
  title: string;
  company: string;
  value: number;
  probability: number;
  stage: DealStage;
  owner: string;
  customerId?: string;
  expectedCloseDate?: string;
  tags?: string[];
  lastActivityAt?: string;
}

export interface CrmCustomer {
  id: string;
  name: string;
  industry: string;
  status: string;
  mrr: number;
  ownerId?: string;
  website?: string;
}

export interface CrmLead {
  id: string;
  title: string;
  status: string;
  score: number;
  estimatedValue: number;
  source?: string;
}

interface CrmFilters {
  search: string;
  status: string | null;
  ownerId: string | null;
  minValue: number | null;
  maxValue: number | null;
}

interface CrmState {
  deals: PipelineDeal[];
  customers: CrmCustomer[];
  leads: CrmLead[];
  selectedDealId: string | null;
  selectedCustomerId: string | null;
  filters: CrmFilters;
  viewMode: "board" | "list" | "table";
  isLoading: boolean;
  lastSyncedAt: string | null;

  setDeals: (deals: PipelineDeal[]) => void;
  setCustomers: (customers: CrmCustomer[]) => void;
  setLeads: (leads: CrmLead[]) => void;
  selectDeal: (id: string | null) => void;
  selectCustomer: (id: string | null) => void;
  moveDeal: (dealId: string, stage: DealStage) => void;
  updateDeal: (dealId: string, patch: Partial<PipelineDeal>) => void;
  addDeal: (deal: PipelineDeal) => void;
  removeDeal: (dealId: string) => void;
  setFilters: (patch: Partial<CrmFilters>) => void;
  resetFilters: () => void;
  setViewMode: (mode: "board" | "list" | "table") => void;
  setLoading: (loading: boolean) => void;
  markSynced: () => void;

  filteredDeals: () => PipelineDeal[];
  filteredCustomers: () => CrmCustomer[];
  pipelineSummary: () => { totalValue: number; weightedValue: number; dealCount: number };
  dealsByStage: () => Record<DealStage, PipelineDeal[]>;
}

const defaultFilters: CrmFilters = {
  search: "",
  status: null,
  ownerId: null,
  minValue: null,
  maxValue: null,
};

export const useCrmStore = create<CrmState>()(
  persist(
    (set, get) => ({
      deals: [],
      customers: [],
      leads: [],
      selectedDealId: null,
      selectedCustomerId: null,
      filters: { ...defaultFilters },
      viewMode: "board",
      isLoading: false,
      lastSyncedAt: null,

      setDeals: (deals) => set({ deals }),
      setCustomers: (customers) => set({ customers }),
      setLeads: (leads) => set({ leads }),
      selectDeal: (selectedDealId) => set({ selectedDealId }),
      selectCustomer: (selectedCustomerId) => set({ selectedCustomerId }),

      moveDeal: (dealId, stage) =>
        set((s) => ({
          deals: s.deals.map((d) =>
            d.id === dealId ? { ...d, stage, probability: stage === "closed" ? 100 : d.probability } : d,
          ),
        })),

      updateDeal: (dealId, patch) =>
        set((s) => ({
          deals: s.deals.map((d) => (d.id === dealId ? { ...d, ...patch } : d)),
        })),

      addDeal: (deal) => set((s) => ({ deals: [...s.deals, deal] })),
      removeDeal: (dealId) => set((s) => ({ deals: s.deals.filter((d) => d.id !== dealId) })),

      setFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
      resetFilters: () => set({ filters: { ...defaultFilters } }),
      setViewMode: (viewMode) => set({ viewMode }),
      setLoading: (isLoading) => set({ isLoading }),
      markSynced: () => set({ lastSyncedAt: new Date().toISOString() }),

      filteredDeals: () => {
        const { deals, filters } = get();
        return deals.filter((d) => {
          if (filters.search) {
            const q = filters.search.toLowerCase();
            if (!d.title.toLowerCase().includes(q) && !d.company.toLowerCase().includes(q)) return false;
          }
          if (filters.ownerId && d.owner !== filters.ownerId) return false;
          if (filters.minValue != null && d.value < filters.minValue) return false;
          if (filters.maxValue != null && d.value > filters.maxValue) return false;
          return true;
        });
      },

      filteredCustomers: () => {
        const { customers, filters } = get();
        return customers.filter((c) => {
          if (filters.search) {
            const q = filters.search.toLowerCase();
            if (!c.name.toLowerCase().includes(q) && !c.industry.toLowerCase().includes(q)) return false;
          }
          if (filters.status && c.status !== filters.status) return false;
          return true;
        });
      },

      pipelineSummary: () => {
        const deals = get().filteredDeals();
        return {
          totalValue: deals.reduce((s, d) => s + d.value, 0),
          weightedValue: deals.reduce((s, d) => s + (d.value * d.probability) / 100, 0),
          dealCount: deals.length,
        };
      },

      dealsByStage: () => {
        const deals = get().filteredDeals();
        const stages: DealStage[] = ["discovery", "qualified", "proposal", "negotiation", "closed"];
        return Object.fromEntries(
          stages.map((stage) => [stage, deals.filter((d) => d.stage === stage)]),
        ) as Record<DealStage, PipelineDeal[]>;
      },
    }),
    { name: "getero-crm-store", partialize: (s) => ({ viewMode: s.viewMode, filters: s.filters }) },
  ),
);
