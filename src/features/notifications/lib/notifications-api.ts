import { z } from "zod";
import { getApiBaseUrl } from "@/lib/api-config";
import {
  jobNotificationSchema,
  ribbonNotificationSchema,
  type JobNotificationItem,
  type NotificationMutationPayload,
  type RibbonNotificationItem,
} from "@/features/notifications/lib/types";

const listEnvelopeSchema = z.object({
  success: z.boolean(),
  data: z.object({
    items: z.array(jobNotificationSchema),
    total: z.number(),
  }),
});

const ribbonEnvelopeSchema = z.object({
  success: z.boolean(),
  data: z.object({
    items: z.array(ribbonNotificationSchema),
    total: z.number(),
  }),
});

const itemEnvelopeSchema = z.object({
  success: z.boolean(),
  data: jobNotificationSchema,
});

export class NotificationsApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "NotificationsApiError";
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

export const notificationsApi = {
  async listPublic(filters?: {
    search?: string;
    category?: string;
  }): Promise<JobNotificationItem[]> {
    const params = new URLSearchParams();
    params.set("includeClosed", "true");
    if (filters?.search?.trim()) params.set("search", filters.search.trim());
    if (filters?.category) params.set("category", filters.category);

    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/notifications?${params.toString()}`,
      {
        credentials: "include",
        headers: { accept: "application/json" },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new NotificationsApiError(
        await readError(response, "Could not load job notifications."),
        response.status,
      );
    }
    const parsed = listEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new NotificationsApiError("Unexpected notifications response.", 500);
    }
    return parsed.data.data.items;
  },

  async listRibbon(): Promise<RibbonNotificationItem[]> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/notifications/ribbon`,
      {
        credentials: "include",
        headers: { accept: "application/json" },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new NotificationsApiError("Could not load ribbon updates.", response.status);
    }
    const parsed = ribbonEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) return [];
    return parsed.data.data.items;
  },

  async getPublic(idOrSlug: string): Promise<JobNotificationItem> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/notifications/${encodeURIComponent(idOrSlug)}`,
      {
        credentials: "include",
        headers: { accept: "application/json" },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new NotificationsApiError(
        await readError(response, "Notification not found."),
        response.status,
      );
    }
    const parsed = itemEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new NotificationsApiError("Unexpected notification response.", 500);
    }
    return parsed.data.data;
  },

  async listAdmin(): Promise<JobNotificationItem[]> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/notifications`,
      {
        credentials: "include",
        headers: { accept: "application/json" },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new NotificationsApiError(
        await readError(response, "Could not load admin notifications."),
        response.status,
      );
    }
    const parsed = listEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new NotificationsApiError("Unexpected admin notifications response.", 500);
    }
    return parsed.data.data.items;
  },

  async create(
    payload: NotificationMutationPayload,
  ): Promise<JobNotificationItem> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/notifications`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(payload),
      },
    );
    if (!response.ok) {
      throw new NotificationsApiError(
        await readError(response, "Could not create notification."),
        response.status,
      );
    }
    const parsed = itemEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new NotificationsApiError("Unexpected create response.", 500);
    }
    return parsed.data.data;
  },

  async update(
    id: string,
    payload: Partial<NotificationMutationPayload>,
  ): Promise<JobNotificationItem> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/notifications/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(payload),
      },
    );
    if (!response.ok) {
      throw new NotificationsApiError(
        await readError(response, "Could not update notification."),
        response.status,
      );
    }
    const parsed = itemEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new NotificationsApiError("Unexpected update response.", 500);
    }
    return parsed.data.data;
  },

  async remove(id: string): Promise<void> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/notifications/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );
    if (!response.ok) {
      throw new NotificationsApiError(
        await readError(response, "Could not delete notification."),
        response.status,
      );
    }
  },
};
