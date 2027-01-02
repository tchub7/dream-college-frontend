import { z } from "zod";

export const NOTIFICATION_CATEGORIES = [
  "ARMY",
  "NAVY",
  "AIR_FORCE",
  "DEFENCE",
  "NEET_JEE",
  "POLICE",
  "GOVT_JOB",
  "ADMIT_CARD",
  "RESULT",
  "OTHER",
] as const;

export const NOTIFICATION_STATUSES = ["ACTIVE", "DRAFT", "CLOSED"] as const;

export const CATEGORY_LABELS: Record<NotificationCategory, string> = {
  ARMY: "Indian Army",
  NAVY: "Indian Navy",
  AIR_FORCE: "Indian Air Force",
  DEFENCE: "Defence",
  NEET_JEE: "NEET / IIT-JEE",
  POLICE: "Police",
  GOVT_JOB: "Govt Job",
  ADMIT_CARD: "Admit Card",
  RESULT: "Result",
  OTHER: "Other",
};

export const notificationAttachmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string().url(),
  contentType: z.enum([
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ]),
  size: z.number().int().positive(),
});

export const jobNotificationSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  organization: z.string(),
  category: z.enum(NOTIFICATION_CATEGORIES),
  status: z.enum(NOTIFICATION_STATUSES),
  summary: z.string(),
  description: z.string(),
  vacancies: z.string().nullable(),
  qualification: z.string().nullable(),
  ageLimit: z.string().nullable(),
  salary: z.string().nullable(),
  location: z.string().nullable(),
  applicationFee: z.string().nullable(),
  selectionProcess: z.string().nullable(),
  requirements: z.array(z.string()).default([]),
  publishedAt: z.string(),
  startDate: z.string().nullable(),
  lastDate: z.string().nullable(),
  examDate: z.string().nullable(),
  pdfUrl: z.string().nullable(),
  applyUrl: z.string().nullable(),
  attachments: z.array(notificationAttachmentSchema).max(3).default([]),
  showInRibbon: z.boolean(),
  isPinned: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const ribbonNotificationSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  category: z.enum(NOTIFICATION_CATEGORIES),
  lastDate: z.string().nullable(),
  isPinned: z.boolean(),
});

export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];
export type NotificationAttachment = z.infer<typeof notificationAttachmentSchema>;
export type JobNotificationItem = z.infer<typeof jobNotificationSchema>;
export type RibbonNotificationItem = z.infer<typeof ribbonNotificationSchema>;

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("https://") ||
      value.startsWith("http://"),
    "Enter a valid URL starting with https:// or http://",
  );

export const notificationFormSchema = z.object({
  title: z.string().trim().min(3, "Enter a notification title.").max(220),
  organization: z.string().trim().min(2, "Enter the organization.").max(180),
  category: z.enum(NOTIFICATION_CATEGORIES),
  status: z.enum(NOTIFICATION_STATUSES),
  summary: z
    .string()
    .trim()
    .min(5, "Enter a short summary (also used for the top scrolling ribbon).")
    .max(400),
  description: z
    .string()
    .trim()
    .min(10, "Enter full job notification details.")
    .max(10000),
  vacancies: z.string().trim().max(80),
  qualification: z.string().trim().max(1000),
  ageLimit: z.string().trim().max(120),
  salary: z.string().trim().max(120),
  location: z.string().trim().max(120),
  applicationFee: z.string().trim().max(120),
  selectionProcess: z.string().trim().max(2000),
  requirementsText: z.string().max(4000),
  startDate: z.string().trim().max(60),
  lastDate: z.string().trim().max(60),
  examDate: z.string().trim().max(60),
  pdfUrl: optionalUrl,
  applyUrl: optionalUrl,
  showInRibbon: z.boolean(),
  isPinned: z.boolean(),
});

export type NotificationFormValues = z.infer<typeof notificationFormSchema>;

export interface NotificationMutationPayload {
  title: string;
  organization: string;
  category: NotificationCategory;
  status: NotificationStatus;
  summary: string;
  description: string;
  vacancies: string | null;
  qualification: string | null;
  ageLimit: string | null;
  salary: string | null;
  location: string | null;
  applicationFee: string | null;
  selectionProcess: string | null;
  requirements: string[];
  startDate: string | null;
  lastDate: string | null;
  examDate: string | null;
  pdfUrl: string | null;
  applyUrl: string | null;
  attachments: NotificationAttachment[];
  showInRibbon: boolean;
  isPinned: boolean;
}

export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  return url.startsWith("https://") || url.startsWith("http://");
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}
