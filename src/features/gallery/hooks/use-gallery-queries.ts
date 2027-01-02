import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { galleryApi } from "@/features/gallery/lib/gallery-api";
import type { GalleryMutationPayload } from "@/features/gallery/lib/types";

export function usePublicGallery(filters?: {
  search?: string;
  category?: string;
}) {
  return useQuery({
    queryKey: queryKeys.gallery.public(filters),
    queryFn: () => galleryApi.listPublic(filters),
    staleTime: 60_000,
  });
}

export function useAdminGallery() {
  return useQuery({
    queryKey: queryKeys.gallery.admin,
    queryFn: () => galleryApi.listAdmin(),
  });
}

export function useCreateGalleryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GalleryMutationPayload) => galleryApi.create(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.gallery.all });
    },
  });
}

export function useUpdateGalleryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      id: string;
      payload: Partial<GalleryMutationPayload>;
    }) => galleryApi.update(input.id, input.payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.gallery.all });
    },
  });
}

export function useDeleteGalleryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => galleryApi.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.gallery.all });
    },
  });
}
