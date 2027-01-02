"use client";

import { AlertCircle } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { CONSENT_VALIDATION_MESSAGE } from "@/features/auth/config/legal";
import { useAuthCapabilities } from "@/features/auth/hooks/use-auth-queries";
import { FALLBACK_CAPABILITIES } from "@/features/auth/lib/auth-api";
import { useAuthUiStore } from "@/features/auth/store/use-auth-ui-store";

interface TermsConsentProps {
  disabled?: boolean;
  termsVersionOverride?: string;
  privacyPolicyVersionOverride?: string;
}

export function TermsConsent({
  disabled = false,
  termsVersionOverride,
  privacyPolicyVersionOverride,
}: TermsConsentProps) {
  const { data: capabilities = FALLBACK_CAPABILITIES } = useAuthCapabilities();
  const checked = useAuthUiStore((state) => state.consentAccepted);
  const showError = useAuthUiStore((state) => state.showConsentError);
  const setConsentAccepted = useAuthUiStore((state) => state.setConsentAccepted);
  const setTermsOpen = useAuthUiStore((state) => state.setTermsOpen);
  const setPrivacyOpen = useAuthUiStore((state) => state.setPrivacyOpen);

  const termsVersion = termsVersionOverride ?? capabilities.termsVersion;
  const privacyPolicyVersion =
    privacyPolicyVersionOverride ?? capabilities.privacyPolicyVersion;

  return (
    <div className="space-y-2">
      <div
        className={[
          "rounded-xl border p-3.5 transition-colors",
          showError && !checked
            ? "border-[#8B252B]/60 bg-[#8B252B]/5 dark:border-[#8B252B]/80 dark:bg-[#8B252B]/15"
            : checked
              ? "border-[#84CC16]/60 bg-[#84CC16]/5 dark:border-[#84CC16]/50 dark:bg-[#84CC16]/10"
              : "border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/60",
        ].join(" ")}
      >
        <div className="flex items-start gap-3">
          <Checkbox
            id="dream-college-terms-consent"
            checked={checked}
            disabled={disabled}
            onCheckedChange={(value) => setConsentAccepted(value === true)}
            aria-invalid={showError && !checked}
            aria-describedby={
              showError && !checked ? "terms-consent-error" : "terms-consent-meta"
            }
            className="mt-0.5 size-4.5 border-zinc-400 data-checked:border-[#0284C7] data-checked:bg-[#0284C7] data-checked:text-white dark:border-zinc-600 dark:data-checked:border-[#0284C7] dark:data-checked:bg-[#0284C7]"
          />
          <div className="min-w-0 flex-1">
            <label
              htmlFor="dream-college-terms-consent"
              className="block cursor-pointer text-xs leading-5 text-zinc-700 select-none dark:text-zinc-300"
            >
              I agree to the{" "}
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                className="font-semibold text-[#0284C7] underline decoration-[#0284C7]/50 underline-offset-2 transition-colors hover:text-[#0284C7]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                Terms &amp; Conditions
              </button>{" "}
              and{" "}
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="font-semibold text-[#0284C7] underline decoration-[#0284C7]/50 underline-offset-2 transition-colors hover:text-[#0284C7]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                Privacy Policy
              </button>
              .
            </label>
            <p
              id="terms-consent-meta"
              className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400"
            >
              Policy versions: Terms {termsVersion} · Privacy {privacyPolicyVersion}
            </p>
          </div>
        </div>
      </div>

      {showError && !checked && (
        <p
          id="terms-consent-error"
          role="alert"
          className="flex items-start gap-2 text-xs font-medium text-[#8B252B] dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{CONSENT_VALIDATION_MESSAGE}</span>
        </p>
      )}
    </div>
  );
}
