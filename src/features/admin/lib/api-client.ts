import { z } from "zod";
import { getApiBaseUrl } from "@/lib/api-config";
import { useAdminUiStore } from "@/features/admin/store/use-admin-ui-store";
import {
  adminUserSchema,
  adminUsersPageSchema,
  apiErrorBodySchema,
  dashboardOverviewSchema,
  mediaItemSchema,
  mediaPageSchema,
  type AdminUser,
  type AdminUsersPage,
  type CreateUserInput,
  type DashboardOverview,
  type MediaItem,
  type MediaPage,
} from "@/features/admin/lib/types";

const apiEnvelopeSchema = z.object({ data: z.unknown() }).passthrough();
const fieldIssueSchema = z
  .object({ path: z.array(z.union([z.string(), z.number()])), message: z.string() })
  .passthrough();

export class AdminApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: Readonly<Record<string, string>>;

  constructor(
    message: string,
    status: number,
    code: string,
    issues: readonly unknown[] = [],
  ) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.code = code;
    this.fieldErrors = Object.fromEntries(
      issues.flatMap((issue) => {
        const parsed = fieldIssueSchema.safeParse(issue);
        return parsed.success && parsed.data.path.length > 0
          ? [[String(parsed.data.path[0]), parsed.data.message]]
          : [];
      }),
    );
  }
}

function apiOrigin(): string {
  return getApiBaseUrl();
}

function redirectForUnauthorized(status: number, code: string): void {
  if (
    status === 401 &&
    code === "UNAUTHENTICATED" &&
    typeof window !== "undefined" &&
    window.location.pathname !== "/admin/login"
  ) {
    window.location.assign("/admin/login");
  }
  if (status === 403 && typeof window !== "undefined" && (code === "FORBIDDEN" || code === "ACCOUNT_DEACTIVATED")) {
    useAdminUiStore.getState().setAccessDenied(true);
  }
}

async function readFailure(response: Response): Promise<AdminApiError> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  const parsed = apiErrorBodySchema.safeParse(body);
  const message = parsed.success
    ? (parsed.data.message ?? "The request could not be completed.")
    : "The request could not be completed.";
  const code = parsed.success ? (parsed.data.code ?? "API_ERROR") : "API_ERROR";
  const rawIssues = parsed.success
    ? (parsed.data.errors ?? (Array.isArray(parsed.data.details) ? parsed.data.details : []))
    : [];
  redirectForUnauthorized(response.status, code);
  return new AdminApiError(message, response.status, code, rawIssues);
}

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  if (init.body !== undefined && !(init.body instanceof FormData)) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(`${apiOrigin()}/api/v1/admin${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) throw await readFailure(response);

  const json: unknown = await response.json();
  const envelope = apiEnvelopeSchema.safeParse(json);
  const payload = envelope.success ? envelope.data.data : json;
  const result = schema.safeParse(payload);
  if (!result.success) {
    throw new AdminApiError("The server returned an unexpected response.", response.status, "INVALID_RESPONSE");
  }
  return result.data;
}

async function requestNoContent(path: string, init: RequestInit): Promise<void> {
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  const response = await fetch(`${apiOrigin()}/api/v1/admin${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) throw await readFailure(response);
}

function encodeQuery(values: Record<string, string | number | boolean | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

function unwrapUpload(json: unknown): unknown {
  const envelope = apiEnvelopeSchema.safeParse(json);
  return envelope.success ? envelope.data.data : json;
}

function uploadFile(
  file: File,
  signal: AbortSignal,
  onProgress: (progress: number) => void,
): Promise<MediaItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append("file", file, file.name);
    xhr.open("POST", `${apiOrigin()}/api/v1/admin/uploads`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("accept", "application/json");
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });
    xhr.addEventListener("load", () => {
      let json: unknown;
      try {
        json = JSON.parse(xhr.responseText) as unknown;
      } catch {
        json = null;
      }
      if (xhr.status < 200 || xhr.status >= 300) {
        const failure = apiErrorBodySchema.safeParse(json);
        const code = failure.success ? (failure.data.code ?? "API_ERROR") : "API_ERROR";
        const message = failure.success ? (failure.data.message ?? "Upload failed.") : "Upload failed.";
        redirectForUnauthorized(xhr.status, code);
        reject(new AdminApiError(message, xhr.status, code));
        return;
      }
      const parsed = mediaItemSchema.safeParse(unwrapUpload(json));
      if (!parsed.success) {
        reject(new AdminApiError("The server returned an unexpected upload response.", xhr.status, "INVALID_RESPONSE"));
        return;
      }
      resolve(parsed.data);
    });
    xhr.addEventListener("error", () => reject(new AdminApiError("Upload connection failed.", 0, "NETWORK_ERROR")));
    xhr.addEventListener("abort", () => reject(new DOMException("Upload cancelled.", "AbortError")));
    const abort = () => xhr.abort();
    if (signal.aborted) {
      xhr.abort();
      return;
    }
    signal.addEventListener("abort", abort, { once: true });
    xhr.addEventListener("loadend", () => signal.removeEventListener("abort", abort), { once: true });
    xhr.send(form);
  });
}

export const adminApi = {
  getOverview: (): Promise<DashboardOverview> => request("/overview", dashboardOverviewSchema),

  listUsers: (query: {
    page: number;
    pageSize: number;
    search?: string;
    role?: string;
    isActive?: boolean;
  }): Promise<AdminUsersPage> =>
    request(`/users${encodeQuery(query)}`, adminUsersPageSchema),

  getUser: (id: string): Promise<AdminUser> =>
    request(`/users/${encodeURIComponent(id)}`, adminUserSchema),

  createUser: (input: CreateUserInput): Promise<AdminUser> =>
    request("/users", adminUserSchema, {
      method: "POST",
      body: JSON.stringify({ ...input, mobile: input.mobile || null }),
    }),

  updateUser: (
    id: string,
    patch: { role?: AdminUser["role"]; isActive?: boolean },
  ): Promise<AdminUser> =>
    request(`/users/${encodeURIComponent(id)}`, adminUserSchema, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),

  listMedia: (): Promise<MediaPage> => request("/uploads", mediaPageSchema),
  uploadFile,
  deleteMedia: (id: string): Promise<void> =>
    requestNoContent(`/uploads/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
