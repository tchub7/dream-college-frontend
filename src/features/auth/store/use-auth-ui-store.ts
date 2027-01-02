import { create } from "zustand";
import { CONSENT_VALIDATION_MESSAGE } from "@/features/auth/config/legal";
import type { AuthMethod } from "@/features/auth/components/AuthMethodSelector";

interface AuthUiState {
  method: AuthMethod;
  consentAccepted: boolean;
  showConsentError: boolean;
  authError: string | null;
  termsOpen: boolean;
  privacyOpen: boolean;
  setMethod: (method: AuthMethod) => void;
  setConsentAccepted: (checked: boolean) => void;
  blockForConsent: () => void;
  setAuthError: (message: string | null) => void;
  clearAuthError: () => void;
  setTermsOpen: (open: boolean) => void;
  setPrivacyOpen: (open: boolean) => void;
  reset: () => void;
}

export const useAuthUiStore = create<AuthUiState>((set) => ({
  method: "password",
  consentAccepted: false,
  showConsentError: false,
  authError: null,
  termsOpen: false,
  privacyOpen: false,
  setMethod: (method) => set({ method, authError: null }),
  setConsentAccepted: (checked) =>
    set((state) => ({
      consentAccepted: checked,
      showConsentError: checked ? false : state.showConsentError,
      authError:
        checked && state.authError === CONSENT_VALIDATION_MESSAGE
          ? null
          : state.authError,
    })),
  blockForConsent: () =>
    set({ showConsentError: true, authError: CONSENT_VALIDATION_MESSAGE }),
  setAuthError: (authError) => set({ authError }),
  clearAuthError: () => set({ authError: null }),
  setTermsOpen: (termsOpen) => set({ termsOpen }),
  setPrivacyOpen: (privacyOpen) => set({ privacyOpen }),
  reset: () =>
    set({
      method: "password",
      consentAccepted: false,
      showConsentError: false,
      authError: null,
      termsOpen: false,
      privacyOpen: false,
    }),
}));
