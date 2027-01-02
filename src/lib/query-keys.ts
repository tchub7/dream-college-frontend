export interface AdminUsersQueryFilters {
  page: number;
  pageSize?: number | undefined;
  search?: string | undefined;
  role?: string | undefined;
  isActive?: string | undefined;
}

export const queryKeys = {
  admin: {
    all: ["admin"] as const,
    overview: ["admin", "overview"] as const,
    usersRoot: ["admin", "users"] as const,
    users: (filters: AdminUsersQueryFilters) =>
      [
        "admin",
        "users",
        {
          page: filters.page,
          pageSize: filters.pageSize ?? 10,
          search: filters.search?.trim() || "",
          role: filters.role || "",
          isActive: filters.isActive || "",
        },
      ] as const,
    media: ["admin", "media"] as const,
  },
  auth: {
    all: ["auth"] as const,
    capabilities: ["auth", "capabilities"] as const,
    consentStatus: ["auth", "consent-status"] as const,
    verificationStatus: ["auth", "verification-status"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    public: (filters?: { search?: string; category?: string }) =>
      [
        "notifications",
        "public",
        {
          search: filters?.search?.trim() || "",
          category: filters?.category || "",
        },
      ] as const,
    ribbon: ["notifications", "ribbon"] as const,
    detail: (idOrSlug: string) =>
      ["notifications", "detail", idOrSlug] as const,
    admin: ["notifications", "admin"] as const,
  },
  gallery: {
    all: ["gallery"] as const,
    public: (filters?: { search?: string; category?: string }) =>
      [
        "gallery",
        "public",
        {
          search: filters?.search?.trim() || "",
          category: filters?.category || "",
        },
      ] as const,
    admin: ["gallery", "admin"] as const,
  },
  leads: {
    all: ["leads"] as const,
    admin: (filters?: { search?: string; status?: string }) =>
      [
        "leads",
        "admin",
        {
          search: filters?.search?.trim() || "",
          status: filters?.status || "",
        },
      ] as const,
    stats: ["leads", "stats"] as const,
  },
} as const;
