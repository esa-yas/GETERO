import { z } from "zod";

export const fileAssetStatusSchema = z.enum(["uploading", "ready", "processing", "failed", "deleted"]);

export const fileAssetSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  uploaderId: z.string().nullable().optional(),
  name: z.string().min(1).max(500),
  mimeType: z.string().nullable().optional(),
  sizeBytes: z.number().int().nonnegative(),
  storageKey: z.string().min(1),
  url: z.string().url().nullable().optional(),
  checksum: z.string().nullable().optional(),
  metadata: z.record(z.unknown()).default({}),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type FileAsset = z.infer<typeof fileAssetSchema>;

export const uploadInitSchema = z.object({
  name: z.string().min(1).max(500),
  mimeType: z.string().optional(),
  sizeBytes: z.number().int().positive().max(5368709120),
  checksum: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type UploadInitInput = z.infer<typeof uploadInitSchema>;

export const uploadCompleteSchema = z.object({
  uploadId: z.string().min(1),
  checksum: z.string().optional(),
});

export const signedUrlSchema = z.object({
  url: z.string().url(),
  expiresAt: z.string().datetime(),
  method: z.enum(["GET", "PUT"]).default("GET"),
});

export type SignedUrl = z.infer<typeof signedUrlSchema>;

export const fileListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  mimeType: z.string().optional(),
  uploaderId: z.string().optional(),
  search: z.string().max(200).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export type FileListQuery = z.infer<typeof fileListQuerySchema>;

export const fileShareSchema = z.object({
  fileId: z.string().min(1),
  expiresInSeconds: z.number().int().min(60).max(604800).default(3600),
  password: z.string().min(8).max(100).optional(),
  maxDownloads: z.number().int().positive().optional(),
});

export type FileShareInput = z.infer<typeof fileShareSchema>;

export const fileVersionSchema = z.object({
  id: z.string().min(1),
  fileId: z.string().min(1),
  version: z.number().int().positive(),
  sizeBytes: z.number().int().nonnegative(),
  storageKey: z.string(),
  createdById: z.string().nullable().optional(),
  createdAt: z.string().datetime(),
});

export type FileVersion = z.infer<typeof fileVersionSchema>;

export const bulkDeleteFilesSchema = z.object({
  ids: z.array(z.string()).min(1).max(50),
});

export const fileTagSchema = z.object({
  fileId: z.string(),
  tagId: z.string(),
  tagName: z.string(),
});
