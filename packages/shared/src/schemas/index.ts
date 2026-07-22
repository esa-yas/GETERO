import { z } from "zod";

export * from "./crm.js";
export * from "./hrm.js";
export * from "./billing.js";
export * from "./calendar.js";
export * from "./projects.js";
export * from "./education.js";

export const offsetPageMetaSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().positive(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});

export function paginatedSchema<T extends z.ZodTypeAny>(item: T) {
  return z.object({
    data: z.array(item),
    meta: offsetPageMetaSchema,
  });
}

export * from "./analytics.js";
export * from "./notifications.js";
export * from "./search.js";
export * from "./workflows.js";
export * from "./files.js";
