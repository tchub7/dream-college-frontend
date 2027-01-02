import { z } from "zod";

export const LEAD_STATUSES = ["NEW", "CONTACTED", "ENROLLED", "CLOSED"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  ENROLLED: "Enrolled",
  CLOSED: "Closed",
};

export const LEAD_SOURCE_LABELS: Record<string, string> = {
  website: "Homepage",
  timer: "5/15m Popup",
  "enquiry-button": "Enquiry Pill",
  dsat: "D-SAT",
  army: "Army Page",
  navy: "Navy Page",
  airforce: "Air Force Page",
  neet: "NEET Page",
  jee: "JEE Page",
};

export const enquiryLeadSchema = z.object({
  id: z.string(),
  name: z.string(),
  mobile: z.string(),
  additionalMobiles: z.array(z.string()).default([]),
  course: z.string().nullable(),
  source: z.string(),
  status: z.enum(LEAD_STATUSES),
  enquiryCount: z.number().int().min(1),
  lastEnquiredAt: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const leadsStatsSchema = z.object({
  totalLeads: z.number().int().nonnegative(),
  totalEnquiries: z.number().int().nonnegative(),
  repeatLeads: z.number().int().nonnegative(),
  newToday: z.number().int().nonnegative(),
  newLast7d: z.number().int().nonnegative(),
  dailyTrend: z.array(
    z.object({
      date: z.string(),
      label: z.string(),
      uniqueLeads: z.number().int().nonnegative(),
      totalEnquiries: z.number().int().nonnegative(),
    }),
  ),
  bySource: z.array(
    z.object({
      source: z.string(),
      count: z.number().int().nonnegative(),
      enquiries: z.number().int().nonnegative(),
    }),
  ),
  byStatus: z.array(
    z.object({
      status: z.string(),
      count: z.number().int().nonnegative(),
    }),
  ),
});

export type EnquiryLead = z.infer<typeof enquiryLeadSchema>;
export type LeadsStats = z.infer<typeof leadsStatsSchema>;

export function formatLeadDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
