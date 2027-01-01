"use client";

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { AlertCircle, ArrowLeft, Clock, LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  OTP_EXPIRY_SECONDS,
  OTP_LENGTH,
  OTP_RESEND_SECONDS,
} from "@/features/auth/config/legal";
import { otpVerificationSchema } from "@/features/auth/lib/schemas";

interface OTPVerificationFormProps {
  targetLabel: string;
  backLabel?: string;
  submitLabel?: string;
  onChangeTarget: () => void;
  onVerifyCode: (code: string) => Promise<string | null>;
  onResendCode: () => Promise<string | null>;
}

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function OTPVerificationForm({
  targetLabel,
  backLabel = "Change email address",
  submitLabel = "Verify & Sign In",
  onChangeTarget,
  onVerifyCode,
  onResendCode,
}: OTPVerificationFormProps) {
  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length: OTP_LENGTH }, () => ""),
  );
  const [codeError, setCodeError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendLeft, setResendLeft] = useState(OTP_RESEND_SECONDS);
  const [expiryLeft, setExpiryLeft] = useState(OTP_EXPIRY_SECONDS);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setResendLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setExpiryLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isExpired = expiryLeft <= 0;
  const fullCode = digits.join("");

  function updateDigit(index: number, raw: string): void {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    const chars = clean.slice(0, OTP_LENGTH - index).split("");
    setDigits((prev) => {
      const next = [...prev];
      chars.forEach((char, offset) => {
        next[index + offset] = char;
      });
      return next;
    });
    setCodeError(null);

    const nextIndex = Math.min(index + chars.length, OTP_LENGTH - 1);
    inputRefs.current[nextIndex]?.focus();
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>): void {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    const chars = pasted.slice(0, OTP_LENGTH).split("");
    setDigits(Array.from({ length: OTP_LENGTH }, (_, idx) => chars[idx] ?? ""));
    setCodeError(null);
    const focusIdx = Math.min(chars.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  }

  async function handleVerify(): Promise<void> {
    setCodeError(null);

    if (isExpired) {
      setCodeError("This OTP has expired. Please request a new code.");
      return;
    }

    const parsed = otpVerificationSchema.safeParse({ code: fullCode });
    if (!parsed.success) {
      setCodeError(parsed.error.issues[0]?.message ?? "Enter a valid 6-digit OTP.");
      return;
    }

    setVerifying(true);
    try {
      const errorMessage = await onVerifyCode(parsed.data.code);
      if (errorMessage) setCodeError(errorMessage);
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend(): Promise<void> {
    setCodeError(null);
    setResending(true);
    try {
      const errorMessage = await onResendCode();
      if (errorMessage) {
        setCodeError(errorMessage);
        return;
      }
      setDigits(Array.from({ length: OTP_LENGTH }, () => ""));
      setResendLeft(OTP_RESEND_SECONDS);
      setExpiryLeft(OTP_EXPIRY_SECONDS);
      inputRefs.current[0]?.focus();
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <button
          type="button"
          onClick={onChangeTarget}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7] hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          {backLabel}
        </button>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Enter the {OTP_LENGTH}-digit code sent to{" "}
          <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
            {targetLabel}
          </span>
        </p>
      </div>

      <fieldset className="space-y-2">
        <legend className="sr-only">Six-digit verification code</legend>
        <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={OTP_LENGTH}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${index + 1}`}
              value={digit}
              disabled={verifying || isExpired}
              onChange={(event) => updateDigit(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={handlePaste}
              className="h-12 w-full rounded-xl border border-zinc-300 bg-white text-center font-mono text-lg font-semibold text-zinc-900 outline-none transition focus:border-[#0284C7] focus:ring-4 focus:ring-[#0284C7]/15 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          ))}
        </div>

        {codeError && (
          <p
            role="alert"
            className="flex items-start gap-1.5 text-xs font-medium text-[#8B252B] dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>{codeError}</span>
          </p>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span
          className={[
            "inline-flex items-center gap-1.5 font-medium",
            isExpired
              ? "text-[#8B252B] dark:text-rose-300"
              : "text-zinc-500 dark:text-zinc-400",
          ].join(" ")}
        >
          <Clock className="size-3.5" aria-hidden="true" />
          {isExpired ? "OTP expired" : `Expires in ${formatSeconds(expiryLeft)}`}
        </span>

        <button
          type="button"
          disabled={resendLeft > 0 || resending}
          onClick={() => void handleResend()}
          className="inline-flex items-center gap-1.5 font-semibold text-[#0284C7] transition hover:underline disabled:cursor-not-allowed disabled:text-zinc-400 disabled:no-underline dark:disabled:text-zinc-500"
        >
          {resending ? (
            <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="size-3.5" aria-hidden="true" />
          )}
          {resendLeft > 0 ? `Resend in ${resendLeft}s` : "Resend OTP"}
        </button>
      </div>

      <Button
        type="button"
        disabled={verifying || isExpired || fullCode.length !== OTP_LENGTH}
        onClick={() => void handleVerify()}
        className="h-11 w-full rounded-xl bg-[#0284C7] text-sm font-semibold text-white shadow-sm hover:bg-[#0284C7]/90 disabled:opacity-60"
      >
        {verifying ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Verifying code…
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </div>
  );
}
