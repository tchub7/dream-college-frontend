import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import {
  acknowledgePreAuthConsent,
  fetchAuthCapabilities,
  fetchConsentStatus,
  fetchVerificationStatus,
  saveAuthenticatedConsent,
  saveUnverifiedMobile,
} from "@/features/auth/lib/auth-api";

export function useAuthCapabilities() {
  return useQuery({
    queryKey: queryKeys.auth.capabilities,
    queryFn: fetchAuthCapabilities,
    staleTime: 5 * 60_000,
  });
}

export function useConsentStatus(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.auth.consentStatus,
    queryFn: fetchConsentStatus,
    enabled,
    staleTime: 60_000,
  });
}

export function useAcknowledgeConsent() {
  return useMutation({
    mutationFn: acknowledgePreAuthConsent,
  });
}

export function useSaveAuthenticatedConsent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveAuthenticatedConsent,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.auth.consentStatus, data);
    },
  });
}

export function useVerificationStatus() {
  return useQuery({
    queryKey: queryKeys.auth.verificationStatus,
    queryFn: fetchVerificationStatus,
  });
}

export function useSaveUnverifiedMobile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mobile: string) => saveUnverifiedMobile(mobile),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.auth.verificationStatus, data);
    },
  });
}
