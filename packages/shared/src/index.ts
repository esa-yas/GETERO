import { z } from "zod";

export * from "./permissions.js";
export * from "./api-types.js";
export * from "./constants.js";
export * from "./utils.js";
export * from "./schemas/index.js";
export * from "./events.js";
export * from "./validators.js";
export * from "./errors.js";

/** Common ID branded as string for cross-app contracts. */
export const IdSchema = z.string().min(1);

export const OrganizationSchema = z.object({
  id: IdSchema,
  slug: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(200),
  plan: z.enum(["free", "pro", "enterprise", "starter", "growth"]).default("free"),
});

export type Organization = z.infer<typeof OrganizationSchema>;

export const UserSchema = z.object({
  id: IdSchema,
  email: z.string().email(),
  name: z.string().min(1).max(200).optional(),
});

export type User = z.infer<typeof UserSchema>;

export const JwtClaimsSchema = z.object({
  sub: IdSchema,
  email: z.string().email().optional(),
  orgId: IdSchema,
  roles: z.array(z.string()).default([]),
  permissions: z.array(z.string()).default([]),
  iss: z.string().optional(),
  aud: z.union([z.string(), z.array(z.string())]).optional(),
});

export type JwtClaims = z.infer<typeof JwtClaimsSchema>;

export const AiChatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["system", "user", "assistant", "tool"]),
        content: z.string().min(1),
      }),
    )
    .min(1),
  useRag: z.boolean().default(true),
  topK: z.number().int().min(1).max(20).optional(),
});

export type AiChatRequest = z.infer<typeof AiChatRequestSchema>;

export const AnalyticsQuestionSchema = z.object({
  question: z.string().min(3).max(4000),
  modules: z.array(z.string()).default(["crm", "analytics"]),
  timeRange: z.string().default("last_90_days"),
});

export type AnalyticsQuestion = z.infer<typeof AnalyticsQuestionSchema>;

export const MODULES = [
  "organization",
  "crm",
  "hrm",
  "projects",
  "lms",
  "analytics",
  "ai",
  "billing",
  "calendar",
  "files",
  "workflows",
] as const;

export type GeteroModule = (typeof MODULES)[number];

export { APP_NAME, APP_TAGLINE } from "./constants.js";
