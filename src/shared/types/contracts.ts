import { z } from "zod";

export const roleSchema = z.enum(["Admin", "Manager", "Member"]);
export const statusSchema = z.enum(["active", "invited", "suspended"]);

export const sessionUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: roleSchema,
});

export const authResponseSchema = z.object({
  user: sessionUserSchema,
  accessToken: z.string(),
  refreshToken: z.string(),
});

export const refreshResponseSchema = authResponseSchema.pick({
  accessToken: true,
  refreshToken: true,
});

export const organizationSchema = z.object({
  id: z.string(),
  name: z.string(),
  plan: z.enum(["Enterprise", "Business", "Starter"]),
  members: z.number().int(),
  usage: z.number().min(0).max(100),
});

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: roleSchema,
  status: statusSchema,
  organizationId: z.string(),
  organizationName: z.string(),
  lastActive: z.string(),
});

export const paginationSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

export const usersResponseSchema = z.object({
  items: z.array(userSchema),
  pagination: paginationSchema,
});

export const dashboardSchema = z.object({
  metrics: z.array(z.object({ label: z.string(), value: z.string(), change: z.string() })),
  activity: z.array(
    z.object({ id: z.string(), actor: z.string(), action: z.string(), time: z.string() }),
  ),
  adoption: z.array(z.object({ month: z.string(), value: z.number() })),
});

export const billingSchema = z.object({
  plan: z.string(),
  renewalDate: z.string(),
  seatsUsed: z.number(),
  seatsTotal: z.number(),
  monthlySpend: z.number(),
  invoices: z.array(
    z.object({ id: z.string(), date: z.string(), amount: z.number(), status: z.string() }),
  ),
});

export const settingsSchema = z.object({
  emailNotifications: z.boolean(),
  productUpdates: z.boolean(),
  weeklyDigest: z.boolean(),
});

export const notificationSchema = z.object({
  id: z.string(),
  title: z.string(),
  message: z.string(),
  createdAt: z.string(),
  read: z.boolean(),
});

export const notificationsSchema = z.array(notificationSchema);

export type SessionUser = z.infer<typeof sessionUserSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;
export type Organization = z.infer<typeof organizationSchema>;
export type User = z.infer<typeof userSchema>;
export type UsersResponse = z.infer<typeof usersResponseSchema>;
export type DashboardData = z.infer<typeof dashboardSchema>;
export type BillingData = z.infer<typeof billingSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Notification = z.infer<typeof notificationSchema>;
export type UserStatus = z.infer<typeof statusSchema>;
