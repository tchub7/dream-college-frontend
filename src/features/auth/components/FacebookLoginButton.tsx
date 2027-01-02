"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { authClient } from "@/auth/AuthClient";
import {
  useAcknowledgeConsent,
  useAuthCapabilities,
} from "@/features/auth/hooks/use-auth-queries";
import {
  AuthApiRequestError,
  FALLBACK_CAPABILITIES,
} from "@/features/auth/lib/auth-api";
import { useAuthUiStore } from "@/features/auth/store/use-auth-ui-store";

function FacebookLogo() {
  return (
    <svg
      className="size-4.5 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#1877F2"
        d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.026 4.388 11.02 10.125 11.927v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.093 24 18.099 24 12.073Z"
      />
    </svg>
  );
}

interface FacebookLoginButtonProps {
  callbackPath: string;
  showSetupNotice?: boolean;
}

export function FacebookLoginButton({
  callbackPath,
  showSetupNotice = true,
}: FacebookLoginButtonProps) {
  const [loading, setLoading] = useState(false);
  const { data: capabilities = FALLBACK_CAPABILITIES } = useAuthCapabilities();
  const acknowledgeConsent = useAcknowledgeConsent();
  const consentAccepted = useAuthUiStore((state) => state.consentAccepted);
  const blockForConsent = useAuthUiStore((state) => state.blockForConsent);
  const setAuthError = useAuthUiStore((state) => state.setAuthError);

  const configured = capabilities.facebookEnabled;
  const isDisabled = loading || !consentAccepted || !configured;

  async function handleFacebookLogin(): Promise<void> {
    if (!consentAccepted) {
      blockForConsent();
      return;
    }

    if (!configured) {
      setAuthError(
        capabilities.missingIntegrations?.facebook ||
        "Facebook (Meta) OAuth is not configured on the backend yet. Add FACEBOOK_CLIENT_ID and FACEBOOK_CLIENT_SECRET.",
      );
      return;
    }

    setLoading(true);
    try {
      await acknowledgeConsent.mutateAsync({
        termsVersion: capabilities.termsVersion,
        privacyPolicyVersion: capabilities.privacyPolicyVersion,
      });

      const origin = window.location.origin;
      const result = await authClient.signIn.social({
        provider: "facebook",
        callbackURL: `${origin}${callbackPath}`,
        errorCallbackURL: `${origin}/auth/login?error=oauth_failed`,
      });

      if (result?.error) {
        setAuthError(
          result.error.message ||
          "Facebook sign-in could not be completed. Please try again.",
        );
        setLoading(false);
        return;
      }

      if (result?.data?.redirect && result.data.url) {
        window.location.assign(result.data.url);
      }
    } catch (error: unknown) {
      setAuthError(
        error instanceof AuthApiRequestError
          ? error.message
          : "Unable to start Facebook sign-in. Please verify the authentication server is reachable.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        disabled={isDisabled}
        onClick={() => void handleFacebookLogin()}
        aria-disabled={isDisabled}
        className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 shadow-xs transition-all hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] disabled:cursor-not-allowed disabled:opacity-55 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/90"
      >
        {loading ? (
          <>
            <LoaderCircle className="size-4 animate-spin text-[#0284C7]" aria-hidden="true" />
            <span>Redirecting to Facebook…</span>
          </>
        ) : (
          <>
            <FacebookLogo />
            <span>Facebook</span>
          </>
        )}
      </button>

      {!configured && showSetupNotice && (
        <p className="text-[11px] text-amber-700 dark:text-amber-400">
          Backend setup needed: Facebook (Meta) OAuth credentials are not configured yet.
        </p>
      )}
    </div>
  );
}
