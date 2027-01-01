"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Mail,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { authClient } from "@/auth/AuthClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COUNTRY_CODES } from "@/features/auth/config/legal";
import {
  AuthApiRequestError,
  fetchVerificationStatus,
  saveUnverifiedMobile,
  type VerificationStatusData,
} from "@/features/auth/lib/auth-api";
import {
  mobileUpdateSchema,
  toE164Phone,
  type MobileUpdateValues,
} from "@/features/auth/lib/schemas";
import { OTPVerificationForm } from "@/features/auth/components/OTPVerificationForm";

export function VerificationBanner() {
  const [status, setStatus] = useState<VerificationStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [emailOtpOpen, setEmailOtpOpen] = useState(false);
  const [editingMobile, setEditingMobile] = useState(false);

  const mobileForm = useForm<MobileUpdateValues>({
    resolver: zodResolver(mobileUpdateSchema),
    defaultValues: { countryCode: "+91", mobile: "" },
  });

  useEffect(() => {
    let active = true;
    void fetchVerificationStatus()
      .then((data) => {
        if (!active) return;
        setStatus(data);
        setBannerError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setBannerError(
          error instanceof AuthApiRequestError
            ? error.message
            : "Could not load verification status.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleStartEmailVerification(): Promise<void> {
    if (!status?.email) return;
    setBannerError(null);
    setBannerSuccess(null);

    if (!status.emailOtpEnabled) {
      setBannerError(
        "Email verification provider is not configured on the backend yet (EMAIL_PROVIDER_API_KEY and EMAIL_FROM).",
      );
      return;
    }

    setSendingEmailOtp(true);
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: status.email,
        type: "email-verification",
      });

      if (result.error) {
        setBannerError(
          result.error.message || "Could not send email verification code.",
        );
        return;
      }

      setEmailOtpOpen(true);
    } catch {
      setBannerError("Unable to send email verification code right now.");
    } finally {
      setSendingEmailOtp(false);
    }
  }

  async function handleVerifyEmailCode(code: string): Promise<string | null> {
    if (!status?.email) return "No email address found on this account.";
    const result = await authClient.emailOtp.verifyEmail({
      email: status.email,
      otp: code,
    });

    if (result.error) {
      return result.error.message || "Invalid or expired verification code.";
    }

    setEmailOtpOpen(false);
    setStatus((prev) => (prev ? { ...prev, emailVerified: true } : prev));
    setBannerSuccess("Your email address is now verified.");
    return null;
  }

  async function handleResendEmailCode(): Promise<string | null> {
    if (!status?.email) return "No email address found on this account.";
    const result = await authClient.emailOtp.sendVerificationOtp({
      email: status.email,
      type: "email-verification",
    });
    if (result.error) {
      return result.error.message || "Could not resend verification code.";
    }
    return null;
  }

  async function handleSaveMobile(values: MobileUpdateValues): Promise<void> {
    setBannerError(null);
    setBannerSuccess(null);

    try {
      const e164 = toE164Phone(values.countryCode, values.mobile);
      const updated = await saveUnverifiedMobile(e164);
      setStatus(updated);
      setEditingMobile(false);
      mobileForm.reset({ countryCode: "+91", mobile: "" });
      setBannerSuccess(
        "Mobile number saved. Verification will be available once an SMS/WhatsApp provider is configured.",
      );
    } catch (error: unknown) {
      setBannerError(
        error instanceof AuthApiRequestError
          ? error.message
          : "Could not save mobile number right now.",
      );
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border border-zinc-200 bg-white px-5 py-4 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        <LoaderCircle className="size-4 animate-spin text-[#0284C7]" aria-hidden="true" />
        <span>Checking verification status…</span>
      </div>
    );
  }

  if (!status) {
    return bannerError ? (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-2xl border border-[#8B252B]/40 bg-[#8B252B]/5 px-5 py-4 text-sm text-[#8B252B] dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200"
      >
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>{bannerError}</span>
      </div>
    ) : null;
  }

  const allVerified = status.emailVerified && status.phoneNumberVerified;

  return (
    <section
      aria-label="Account verification status"
      className={[
        "rounded-2xl border p-5 sm:p-6",
        allVerified
          ? "border-[#84CC16]/50 bg-[#84CC16]/5 dark:border-[#84CC16]/40 dark:bg-[#84CC16]/10"
          : "border-[#D4AF37]/60 bg-amber-50/70 dark:border-[#D4AF37]/40 dark:bg-amber-950/20",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <span
          className={[
            "flex size-9 shrink-0 items-center justify-center rounded-xl",
            allVerified
              ? "bg-[#84CC16]/20 text-[#4d7c0f] dark:text-[#84CC16]"
              : "bg-[#D4AF37]/20 text-amber-800 dark:text-[#D4AF37]",
          ].join(" ")}
        >
          {allVerified ? (
            <CheckCircle2 className="size-5" aria-hidden="true" />
          ) : (
            <ShieldAlert className="size-5" aria-hidden="true" />
          )}
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            {allVerified
              ? "Your account contact details are verified"
              : "Optional verification recommended"}
          </h2>
          <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-300">
            {allVerified
              ? "Both your email address and mobile number are verified for admissions and security updates."
              : "You already have full portal access. Verify your email and mobile number whenever ready to unlock official admissions submission and sensitive security changes."}
          </p>
        </div>
      </div>

      {bannerError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-[#8B252B]/40 bg-white px-3.5 py-2.5 text-xs font-medium text-[#8B252B] dark:border-rose-800 dark:bg-zinc-950 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{bannerError}</span>
        </div>
      )}

      {bannerSuccess && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-xl border border-[#84CC16]/60 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-800 dark:border-[#84CC16]/50 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <CheckCircle2
            className="mt-0.5 size-3.5 shrink-0 text-[#4d7c0f] dark:text-[#84CC16]"
            aria-hidden="true"
          />
          <span>{bannerSuccess}</span>
        </div>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {/* Email verification card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold">
              <Mail className="size-4 text-[#0284C7]" aria-hidden="true" />
              Email
            </span>
            <span
              className={[
                "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                status.emailVerified
                  ? "bg-[#84CC16]/15 text-[#4d7c0f] dark:text-[#84CC16]"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
              ].join(" ")}
            >
              {status.emailVerified ? "Verified" : "Unverified"}
            </span>
          </div>
          <p className="mt-1.5 truncate text-xs text-zinc-600 dark:text-zinc-400">
            {status.email ?? "No email saved"}
          </p>

          {!status.emailVerified && status.email && !emailOtpOpen && (
            <Button
              type="button"
              disabled={sendingEmailOtp}
              onClick={() => void handleStartEmailVerification()}
              className="mt-3 h-9 w-full rounded-lg bg-[#0284C7] text-xs font-semibold text-white hover:bg-[#0284C7]/90 disabled:opacity-60"
            >
              {sendingEmailOtp ? (
                <>
                  <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                  Sending OTP…
                </>
              ) : (
                "Verify Email"
              )}
            </Button>
          )}

          {emailOtpOpen && status.email && (
            <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <OTPVerificationForm
                targetLabel={status.email}
                backLabel="Cancel"
                submitLabel="Verify Email"
                onChangeTarget={() => setEmailOtpOpen(false)}
                onVerifyCode={handleVerifyEmailCode}
                onResendCode={handleResendEmailCode}
              />
            </div>
          )}
        </div>

        {/* Mobile verification card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold">
              <Smartphone className="size-4 text-[#0284C7]" aria-hidden="true" />
              Mobile
            </span>
            <span
              className={[
                "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                status.phoneNumberVerified
                  ? "bg-[#84CC16]/15 text-[#4d7c0f] dark:text-[#84CC16]"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
              ].join(" ")}
            >
              {status.phoneNumberVerified ? "Verified" : "Unverified"}
            </span>
          </div>
          <p className="mt-1.5 truncate font-mono text-xs text-zinc-600 dark:text-zinc-400">
            {status.mobile ?? "No mobile number added"}
          </p>

          {editingMobile ? (
            <form
              noValidate
              onSubmit={(event) =>
                void mobileForm.handleSubmit(handleSaveMobile)(event)
              }
              className="mt-3 space-y-2.5"
            >
              <div className="flex gap-2">
                <Controller
                  control={mobileForm.control}
                  name="countryCode"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        if (value) field.onChange(value);
                      }}
                    >
                      <SelectTrigger
                        aria-label="Country code"
                        className="h-9! w-24 shrink-0 rounded-lg border-zinc-300 bg-white px-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        <SelectValue placeholder="+91" />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                        {COUNTRY_CODES.map((item) => (
                          <SelectItem
                            key={item.code}
                            value={item.code}
                            className="text-xs"
                          >
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <Input
                  type="tel"
                  inputMode="tel"
                  placeholder="98765 43210"
                  aria-label="Mobile number"
                  className="h-9 rounded-lg border-zinc-300 bg-white text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  {...mobileForm.register("mobile")}
                />
              </div>
              {mobileForm.formState.errors.mobile && (
                <p className="text-[11px] text-[#8B252B] dark:text-rose-300">
                  {mobileForm.formState.errors.mobile.message}
                </p>
              )}
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={mobileForm.formState.isSubmitting}
                  className="h-8 flex-1 rounded-lg bg-[#0284C7] text-xs font-semibold text-white hover:bg-[#0284C7]/90"
                >
                  Save
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingMobile(false)}
                  className="h-8 rounded-lg px-3 text-xs"
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="mt-3 space-y-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingMobile(true)}
                className="h-9 w-full rounded-lg border-zinc-300 text-xs font-medium dark:border-zinc-700"
              >
                {status.mobile ? "Update Mobile Number" : "Add Mobile Number"}
              </Button>
              {!status.phoneNumberVerified && !status.mobileVerificationEnabled && (
                <p className="text-[11px] leading-4 text-zinc-500 dark:text-zinc-400">
                  Mobile OTP verification will be enabled once an SMS/WhatsApp provider is configured.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
