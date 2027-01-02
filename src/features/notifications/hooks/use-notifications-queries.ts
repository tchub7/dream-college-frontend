import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { notificationsApi } from "@/features/notifications/lib/notifications-api";
import type { NotificationMutationPayload } from "@/features/notifications/lib/types";

export function usePublicNotifications(filters?: {
  search?: string;
  category?: string;
}) {
  return useQuery({
    queryKey: queryKeys.notifications.public(filters),
    queryFn: () => notificationsApi.listPublic(filters),
  });
}

export function useRibbonNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.ribbon,
    queryFn: () => notificationsApi.listRibbon(),
    staleTime: 60_000,
  });
}

export function useNotificationDetail(idOrSlug: string | null) {
  return useQuery({
    queryKey: queryKeys.notifications.detail(idOrSlug ?? ""),
    queryFn: () => notificationsApi.getPublic(idOrSlug!),
    enabled: Boolean(idOrSlug),
  });
}

export function useAdminNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.admin,
    queryFn: () => notificationsApi.listAdmin(),
  });
}

export function useCreateNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: NotificationMutationPayload) =>
      notificationsApi.create(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}

export function useUpdateNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      id: string;
      payload: Partial<NotificationMutationPayload>;
    }) => notificationsApi.update(input.id, input.payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}
