import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  queryKeys,
  type AdminUsersQueryFilters,
} from "@/lib/query-keys";
import { adminApi } from "@/features/admin/lib/api-client";
import type { AdminRole, CreateUserInput } from "@/features/admin/lib/types";

export function useAdminOverview() {
  return useQuery({
    queryKey: queryKeys.admin.overview,
    queryFn: () => adminApi.getOverview(),
  });
}

export function useAdminUsers(filters: AdminUsersQueryFilters) {
  return useQuery({
    queryKey: queryKeys.admin.users(filters),
    queryFn: () =>
      adminApi.listUsers({
        page: filters.page,
        pageSize: filters.pageSize ?? 10,
        search: filters.search?.trim() || undefined,
        role: filters.role || undefined,
        isActive:
          filters.isActive === "true"
            ? true
            : filters.isActive === "false"
              ? false
              : undefined,
      }),
    placeholderData: keepPreviousData,
  });
}

export function useCreateAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => adminApi.createUser(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.usersRoot }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.overview }),
      ]);
    },
  });
}

export function useUpdateAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      id: string;
      patch: { role?: AdminRole; isActive?: boolean };
    }) => adminApi.updateUser(input.id, input.patch),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.usersRoot }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.overview }),
      ]);
    },
  });
}

export function useAdminMedia() {
  return useQuery({
    queryKey: queryKeys.admin.media,
    queryFn: () => adminApi.listMedia(),
  });
}

export function useDeleteAdminMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteMedia(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.media }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.overview }),
      ]);
    },
  });
}
