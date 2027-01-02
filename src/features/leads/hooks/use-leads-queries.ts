import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { leadsApi } from "@/features/leads/lib/leads-api";
import type { LeadStatus } from "@/features/leads/lib/types";

export function useAdminLeads(filters?: { search?: string; status?: string }) {
  return useQuery({
    queryKey: queryKeys.leads.admin(filters),
    queryFn: () => leadsApi.listAdmin(filters),
  });
}

export function useAdminLeadsStats() {
  return useQuery({
    queryKey: queryKeys.leads.stats,
    queryFn: () => leadsApi.getStats(),
    staleTime: 30_000,
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; status: LeadStatus }) =>
      leadsApi.updateStatus(input.id, input.status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => leadsApi.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
    },
  });
}
