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

function GoogleLogo() {
  return (
    <svg
      className="size-4.5 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24A7.2 7.2 0 0 1 4.9 12c0-.78.14-1.53.38-2.24V6.62H1.29A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

interface GoogleLoginButtonProps {
  callbackPath: string;
  showSetupNotice?: boolean;
}

export function GoogleLoginButton({
  callbackPath,
  showSetupNotice = true,
}: GoogleLoginButtonProps) {
  const [loading, setLoading] = useState(false);
  const { data: capabilities = FALLBACK_CAPABILITIES } = useAuthCapabilities();
  const acknowledgeConsent = useAcknowledgeConsent();
  const consentAccepted = useAuthUiStore((state) => state.consentAccepted);
  const blockForConsent = useAuthUiStore((state) => state.blockForConsent);
  const setAuthError = useAuthUiStore((state) => state.setAuthError);

  const configured = capabilities.googleEnabled;
  const isDisabled = loading || !consentAccepted || !configured;

  async function handleGoogleLogin(): Promise<void> {
    if (!consentAccepted) {
      blockForConsent();
      return;
    }

    if (!configured) {
      setAuthError(
        capabilities.missingIntegrations?.google ||
        "Google OAuth is not configured on the backend yet. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.",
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
        provider: "google",
        callbackURL: `${origin}${callbackPath}`,
        errorCallbackURL: `${origin}/auth/login?error=oauth_failed`,
      });

      if (result?.error) {
        setAuthError(
          result.error.message ||
          "Google sign-in could not be completed. Please try again.",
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
          : "Unable to start Google sign-in. Please verify the authentication server is reachable.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        disabled={isDisabled}
        onClick={() => void handleGoogleLogin()}
        aria-disabled={isDisabled}
        className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 shadow-xs transition-all hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] disabled:cursor-not-allowed disabled:opacity-55 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/90"
      >
        {loading ? (
          <>
            <LoaderCircle className="size-4 animate-spin text-[#0284C7]" aria-hidden="true" />
            <span>Redirecting to Google…</span>
          </>
        ) : (
          <>
            <GoogleLogo />
            <span>Google</span>
          </>
        )}
      </button>

      {!configured && showSetupNotice && (
        <p className="text-[11px] text-amber-700 dark:text-amber-400">
          Backend setup needed: Google OAuth credentials are not configured yet.
        </p>
      )}
    </div>
  );
}
