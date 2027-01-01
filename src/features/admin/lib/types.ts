import { z } from "zod";

export const adminRoleSchema = z.enum(["USER", "ADMIN", "SUPER_ADMIN"]);
export type AdminRole = z.infer<typeof adminRoleSchema>;

export const adminUserSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  email: z.string().nullable(),
  mobile: z.string().nullable(),
  role: adminRoleSchema,
  isActive: z.boolean(),
  emailVerified: z.boolean().default(false),
  mobileVerified: z.boolean().default(false),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});
export type AdminUser = z.infer<typeof adminUserSchema>;

export const adminUsersPageSchema = z.object({
  items: z.array(adminUserSchema),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});
export type AdminUsersPage = z.infer<typeof adminUsersPageSchema>;

export const dashboardOverviewSchema = z.object({
  stats: z.object({
    totalUsers: z.number().int().nonnegative(),
    activeUsers: z.number().int().nonnegative(),
    newSignups7d: z.number().int().nonnegative(),
    totalUploads: z.number().int().nonnegative(),
  }),
  latestRegistrations: z.array(adminUserSchema).max(10),
});
export type DashboardOverview = z.infer<typeof dashboardOverviewSchema>;

export const mediaItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  url: z.url(),
  contentType: z.string(),
  size: z.number().int().nonnegative(),
  uploadedAt: z.coerce.date(),
});
export type MediaItem = z.infer<typeof mediaItemSchema>;

export const mediaPageSchema = z.object({
  items: z.array(mediaItemSchema),
  total: z.number().int().nonnegative(),
});
export type MediaPage = z.infer<typeof mediaPageSchema>;

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Name must have at least 2 characters.").max(120),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(8, "Password must have at least 8 characters.").max(128),
  role: adminRoleSchema,
  mobile: z.union([
    z.literal(""),
    z.string().trim().regex(/^\+?[1-9]\d{6,14}$/, "Enter a valid mobile number."),
  ]),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const uploadFileSchema = z
  .file()
  .max(20 * 1024 * 1024, "Files must be 20 MB or smaller.")
  .mime(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

export const apiErrorBodySchema = z
  .object({
    success: z.boolean().optional(),
    message: z.string().optional(),
    code: z.string().optional(),
    errors: z.array(z.unknown()).optional(),
    details: z.unknown().optional(),
  })
  .passthrough();
