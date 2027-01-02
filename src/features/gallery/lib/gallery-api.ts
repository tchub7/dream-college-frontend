import { z } from "zod";
import { getApiBaseUrl } from "@/lib/api-config";
import {
  galleryItemSchema,
  type GalleryItem,
  type GalleryMutationPayload,
} from "@/features/gallery/lib/types";

const listEnvelopeSchema = z.object({
  success: z.boolean(),
  data: z.object({
    items: z.array(galleryItemSchema),
    total: z.number(),
  }),
});

const itemEnvelopeSchema = z.object({
  success: z.boolean(),
  data: galleryItemSchema,
});

export class GalleryApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "GalleryApiError";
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

export const galleryApi = {
  async listPublic(filters?: {
    search?: string;
    category?: string;
  }): Promise<GalleryItem[]> {
    const params = new URLSearchParams();
    if (filters?.search?.trim()) params.set("search", filters.search.trim());
    if (filters?.category) params.set("category", filters.category);
    const qs = params.toString();

    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/gallery${qs ? `?${qs}` : ""}`,
      {
        credentials: "include",
        headers: { accept: "application/json" },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      throw new GalleryApiError(
        await readError(response, "Could not load gallery photos."),
        response.status,
      );
    }
    const parsed = listEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new GalleryApiError("Unexpected gallery response.", 500);
    }
    return parsed.data.data.items;
  },

  async listAdmin(): Promise<GalleryItem[]> {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/admin/gallery`, {
      credentials: "include",
      headers: { accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      throw new GalleryApiError(
        await readError(response, "Could not load admin gallery."),
        response.status,
      );
    }
    const parsed = listEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new GalleryApiError("Unexpected admin gallery response.", 500);
    }
    return parsed.data.data.items;
  },

  async create(payload: GalleryMutationPayload): Promise<GalleryItem> {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/admin/gallery`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new GalleryApiError(
        await readError(response, "Could not add gallery photo."),
        response.status,
      );
    }
    const parsed = itemEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new GalleryApiError("Unexpected create gallery response.", 500);
    }
    return parsed.data.data;
  },

  async update(
    id: string,
    payload: Partial<GalleryMutationPayload>,
  ): Promise<GalleryItem> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/gallery/${encodeURIComponent(id)}`,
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
      throw new GalleryApiError(
        await readError(response, "Could not update gallery photo."),
        response.status,
      );
    }
    const parsed = itemEnvelopeSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new GalleryApiError("Unexpected update gallery response.", 500);
    }
    return parsed.data.data;
  },

  async remove(id: string): Promise<void> {
    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/admin/gallery/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );
    if (!response.ok) {
      throw new GalleryApiError(
        await readError(response, "Could not delete gallery photo."),
        response.status,
      );
    }
  },
};
