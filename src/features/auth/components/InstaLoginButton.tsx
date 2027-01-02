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

function InstagramLogo() {
  return (
    <svg
      className="size-4.5 shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FD5949" />
          <stop offset="50%" stopColor="#D6249F" />
          <stop offset="100%" stopColor="#285AEB" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
      <circle
        cx="12"
        cy="12"
        r="4.2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.8"
      />
      <circle cx="17.2" cy="6.8" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}

interface InstagramLoginButtonProps {
  callbackPath: string;
  showSetupNotice?: boolean;
}

export function InstagramLoginButton({
  callbackPath,
  showSetupNotice = true,
}: InstagramLoginButtonProps) {
  const [loading, setLoading] = useState(false);
  const { data: capabilities = FALLBACK_CAPABILITIES } = useAuthCapabilities();
  const acknowledgeConsent = useAcknowledgeConsent();
  const consentAccepted = useAuthUiStore((state) => state.consentAccepted);
  const blockForConsent = useAuthUiStore((state) => state.blockForConsent);
  const setAuthError = useAuthUiStore((state) => state.setAuthError);

  // Note: AuthCapabilities type & FALLBACK_CAPABILITIES lo `instagramEnabled` add cheyali
  const configured = capabilities.instagramEnabled ?? false;
  const isDisabled = loading || !consentAccepted || !configured;

  async function handleInstagramLogin(): Promise<void> {
    if (!consentAccepted) {
      blockForConsent();
      return;
    }

    if (!configured) {
      setAuthError(
        capabilities.missingIntegrations?.instagram ||
        "Instagram OAuth is not configured on the backend yet. Please add INSTAGRAM_CLIENT_ID and INSTAGRAM_CLIENT_SECRET.",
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
        provider: "instagram",
        callbackURL: `${origin}${callbackPath}`,
        errorCallbackURL: `${origin}/auth/login?error=oauth_failed`,
      });

      if (result?.error) {
        setAuthError(
          result.error.message ||
          "Instagram sign-in could not be completed. Please try again.",
        );
        setLoading(false);
        return;
      }

      if (result?.data?.redirect && result.data.url) {
        window.location.assign(result.data.url);
        return;
      }

      // Edge case: redirect URL raakapothe spinner aagipovali
      setLoading(false);
    } catch (error: unknown) {
      setAuthError(
        error instanceof AuthApiRequestError
          ? error.message
          : "Unable to start Instagram sign-in. Please verify the authentication server is reachable.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        disabled={isDisabled}
        onClick={() => void handleInstagramLogin()}
        aria-disabled={isDisabled}
        className={`flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 shadow-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 ${isDisabled
          ? "cursor-not-allowed opacity-55"
          : "hover:border-zinc-400 hover:bg-zinc-50 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/90"
          }`}
      >
        {loading ? (
          <>
            <LoaderCircle
              className="size-4 animate-spin text-[#0284C7]"
              aria-hidden="true"
            />
            <span>Redirecting to Instagram…</span>
          </>
        ) : (
          <>
            <InstagramLogo />
            <span>Instagram</span>
          </>
        )}
      </button>

      {!configured && showSetupNotice && (
        <p className="text-[11px] text-amber-700 dark:text-amber-400">
          Backend setup needed: Instagram OAuth credentials are not configured yet.
        </p>
      )}
    </div>
  );
}