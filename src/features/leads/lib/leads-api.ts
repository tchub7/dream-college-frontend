import { z } from "zod";
import { getApiBaseUrl } from "@/lib/api-config";
import {
  enquiryLeadSchema,
  leadsStatsSchema,
  type EnquiryLead,
  type LeadStatus,
  type LeadsStats,
} from "@/features/leads/lib/types";

const listEnvelopeSchema = z.object({
  success: z.boolean(),
  data: z.object({
    items: z.array(enquiryLeadSchema),
    total: z.number(),
  }),
});

const itemEnvelopeSchema = z.object({
  success: z.boolean(),
  data: enquiryLeadSchema,
});

const statsEnvelopeSchema = z.object({
  success: z.boolean(),
  data: leadsStatsSchema,
});

export class LeadsApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "LeadsApiError";
  }
}

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown };
    return typeof body.message === "string" ? body.message : fallback;
  } catch {
    return fallback;
  }
}

export const leadsApi = {
  async listAdmin(filters?: {
    search?: string;
    status?: string;
  }): Promise<EnquiryLead[]> {
    const params = new URLSearchParams();
    if (filters?.search?.trim()) params.set("search", filters.search.trim());
    if (filters?.status) params.set("status", filters.status);
    const qs = params.toString();

    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/leads${qs ? `?${qs}` : ""}`,
      {
        credentials: "include",
        headers: { accept: "application/json" },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new LeadsApiError(
        await readError(response, "Could not load enquiry leads."),
        response.status,
      );
    }
    const parsed = listEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new LeadsApiError("Unexpected leads response.", 500);
    }
    return parsed.data.data.items;
  },

  async getStats(): Promise<LeadsStats> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/leads/stats`,
      {
        credentials: "include",
        headers: { accept: "application/json" },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new LeadsApiError(
        await readError(response, "Could not load lead statistics."),
        response.status,
      );
    }
    const parsed = statsEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new LeadsApiError("Unexpected lead statistics response.", 500);
    }
    return parsed.data.data;
  },

  async updateStatus(id: string, status: LeadStatus): Promise<EnquiryLead> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/leads/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({ status }),
      },
    );
    if (!response.ok) {
      throw new LeadsApiError(
        await readError(response, "Could not update lead status."),
        response.status,
      );
    }
    const parsed = itemEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new LeadsApiError("Unexpected lead update response.", 500);
    }
    return parsed.data.data;
  },

  async remove(id: string): Promise<void> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/leads/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );
    if (!response.ok) {
      throw new LeadsApiError(
        await readError(response, "Could not delete lead."),
        response.status,
      );
    }
  },
};
