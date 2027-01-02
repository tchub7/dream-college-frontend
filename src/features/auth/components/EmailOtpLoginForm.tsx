"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, LoaderCircle, Mail } from "lucide-react";
import { authClient } from "@/auth/AuthClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAcknowledgeConsent,
  useAuthCapabilities,
} from "@/features/auth/hooks/use-auth-queries";
import {
  AuthApiRequestError,
  FALLBACK_CAPABILITIES,
} from "@/features/auth/lib/auth-api";
import {
  emailOtpRequestSchema,
  type EmailOtpRequestValues,
} from "@/features/auth/lib/schemas";
import { useAuthUiStore } from "@/features/auth/store/use-auth-ui-store";
import { OTPVerificationForm } from "@/features/auth/components/OTPVerificationForm";

interface EmailOtpLoginFormProps {
  onAuthSuccess: () => void;
}

export function EmailOtpLoginForm({ onAuthSuccess }: EmailOtpLoginFormProps) {
  const [sentToEmail, setSentToEmail] = useState<string | null>(null);
  const { data: capabilities = FALLBACK_CAPABILITIES } = useAuthCapabilities();
  const acknowledgeConsent = useAcknowledgeConsent();
  const consentAccepted = useAuthUiStore((state) => state.consentAccepted);
  const blockForConsent = useAuthUiStore((state) => state.blockForConsent);
  const setAuthError = useAuthUiStore((state) => state.setAuthError);
  const clearAuthError = useAuthUiStore((state) => state.clearAuthError);

  const emailOtpEnabled = capabilities.emailOtpEnabled;
  const emailOtpNotice = capabilities.missingIntegrations?.emailOtp;

  const form = useForm<EmailOtpRequestValues>({
    resolver: zodResolver(emailOtpRequestSchema),
    defaultValues: { email: "" },
  });

  async function handleSendOtp(values: EmailOtpRequestValues): Promise<void> {
    clearAuthError();

    if (!consentAccepted) {
      blockForConsent();
      return;
    }

    if (!emailOtpEnabled) {
      setAuthError(
        emailOtpNotice ||
          "Email OTP provider is not configured on the backend yet. Configure EMAIL_PROVIDER_API_KEY and EMAIL_FROM_ADDRESS.",
      );
      return;
    }

    try {
      await acknowledgeConsent.mutateAsync({
        termsVersion: capabilities.termsVersion,
        privacyPolicyVersion: capabilities.privacyPolicyVersion,
      });

      const result = await authClient.emailOtp.sendVerificationOtp({
        email: values.email,
        type: "sign-in",
      });

      if (result.error) {
        setAuthError(
          result.error.message ||
            "Could not send verification code to this email. Please try again.",
        );
        return;
      }

      setSentToEmail(values.email);
    } catch (error: unknown) {
      setAuthError(
        error instanceof AuthApiRequestError
          ? error.message
          : "Unable to send Email OTP right now. Please try again later.",
      );
    }
  }

  async function handleVerify(code: string): Promise<string | null> {
    clearAuthError();
    if (!consentAccepted) {
      blockForConsent();
      return null;
    }
    if (!sentToEmail) return "Please request a verification code first.";

    try {
      await acknowledgeConsent.mutateAsync({
        termsVersion: capabilities.termsVersion,
        privacyPolicyVersion: capabilities.privacyPolicyVersion,
      });

      const result = await authClient.signIn.emailOtp({
        email: sentToEmail,
        otp: code,
      });

      if (result.error) {
        return (
          result.error.message ||
          "Invalid or expired verification code. Please try again."
        );
      }

      onAuthSuccess();
      return null;
    } catch (error: unknown) {
      return error instanceof AuthApiRequestError
        ? error.message
        : "Could not verify the code right now. Please try again.";
    }
  }

  async function handleResend(): Promise<string | null> {
    clearAuthError();
    if (!consentAccepted) {
      blockForConsent();
      return null;
    }
    if (!sentToEmail) return "Enter your email address first.";

    try {
      await acknowledgeConsent.mutateAsync({
        termsVersion: capabilities.termsVersion,
        privacyPolicyVersion: capabilities.privacyPolicyVersion,
      });

      const result = await authClient.emailOtp.sendVerificationOtp({
        email: sentToEmail,
        type: "sign-in",
      });

      if (result.error) {
        return result.error.message || "Could not resend verification code.";
      }
      return null;
    } catch (error: unknown) {
      return error instanceof AuthApiRequestError
        ? error.message
        : "Unable to resend verification code right now.";
    }
  }

  if (sentToEmail) {
    return (
      <OTPVerificationForm
        targetLabel={sentToEmail}
        backLabel="Change email address"
        submitLabel="Verify & Sign In"
        onChangeTarget={() => {
          clearAuthError();
          setSentToEmail(null);
        }}
        onVerifyCode={handleVerify}
        onResendCode={handleResend}
      />
    );
  }

  const isSubmitting = form.formState.isSubmitting;

  return (
    <form
      noValidate
      onSubmit={(event) => void form.handleSubmit(handleSendOtp)(event)}
      className="space-y-4"
    >
      {!emailOtpEnabled && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {emailOtpNotice ||
              "Backend setup needed: configure EMAIL_PROVIDER_API_KEY and EMAIL_FROM_ADDRESS to send Email OTP codes."}
          </span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label
          htmlFor="otp-email"
          className="text-xs font-medium text-zinc-800 dark:text-zinc-200"
        >
          Email address
        </Label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <Input
            id="otp-email"
            type="email"
            autoComplete="email"
            placeholder="student@dreamcollege.in"
            aria-invalid={Boolean(form.formState.errors.email)}
            className="h-11 rounded-xl border-zinc-300 bg-white pr-3.5 pl-10 text-sm transition focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/20 dark:border-zinc-700 dark:bg-zinc-900"
            {...form.register("email")}
          />
        </div>
        {form.formState.errors.email && (
          <p className="text-xs text-[#8B252B] dark:text-rose-300">
            {form.formState.errors.email.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting || !emailOtpEnabled}
        className="h-11 w-full rounded-xl bg-[#0284C7] text-sm font-semibold text-white shadow-sm hover:bg-[#0284C7]/90 disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Sending code…
          </>
        ) : (
          <>
            Send Login OTP
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </Button>

      <p className="text-center text-[11px] text-zinc-500 dark:text-zinc-400">
        Existing Google, Facebook, or password accounts with this email sign in automatically without creating duplicates.
      </p>
    </form>
  );
}
