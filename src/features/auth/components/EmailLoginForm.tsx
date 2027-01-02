"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Mail,
  Smartphone,
  UserRound,
} from "lucide-react";
import { authClient } from "@/auth/AuthClient";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COUNTRY_CODES } from "@/features/auth/config/legal";
import {
  useAcknowledgeConsent,
  useAuthCapabilities,
} from "@/features/auth/hooks/use-auth-queries";
import {
  AuthApiRequestError,
  FALLBACK_CAPABILITIES,
} from "@/features/auth/lib/auth-api";
import { useAuthUiStore } from "@/features/auth/store/use-auth-ui-store";
import {
  emailLoginSchema,
  emailRegisterSchema,
  forgotPasswordSchema,
  toE164Phone,
  type EmailLoginValues,
  type EmailRegisterValues,
  type ForgotPasswordValues,
} from "@/features/auth/lib/schemas";

type EmailViewMode = "login" | "register" | "forgot";

interface EmailLoginFormProps {
  onAuthSuccess: () => void;
}

export function EmailLoginForm({ onAuthSuccess }: EmailLoginFormProps) {
  const [mode, setMode] = useState<EmailViewMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotSentTo, setForgotSentTo] = useState<string | null>(null);
  const { data: capabilities = FALLBACK_CAPABILITIES } = useAuthCapabilities();
  const acknowledgeConsent = useAcknowledgeConsent();
  const consentAccepted = useAuthUiStore((state) => state.consentAccepted);
  const blockForConsent = useAuthUiStore((state) => state.blockForConsent);
  const setAuthError = useAuthUiStore((state) => state.setAuthError);
  const clearAuthError = useAuthUiStore((state) => state.clearAuthError);

  const forgotPasswordEnabled = capabilities.forgotPasswordEnabled;
  const forgotPasswordNotice = capabilities.missingIntegrations?.emailOtp;
  const termsVersion = capabilities.termsVersion;
  const privacyPolicyVersion = capabilities.privacyPolicyVersion;
  const onConsentBlocked = blockForConsent;
  const onError = setAuthError;
  const onClearError = clearAuthError;

  const loginForm = useForm<EmailLoginValues>({
    resolver: zodResolver(emailLoginSchema),
    defaultValues: { email: "", password: "", rememberMe: true },
  });

  const registerForm = useForm<EmailRegisterValues>({
    resolver: zodResolver(emailRegisterSchema),
    defaultValues: {
      name: "",
      email: "",
      countryCode: "+91",
      mobile: "",
      password: "",
    },
  });

  const forgotForm = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function switchMode(next: EmailViewMode): void {
    onClearError();
    setForgotSentTo(null);
    setShowPassword(false);
    setMode(next);
  }

  async function handleLogin(values: EmailLoginValues): Promise<void> {
    onClearError();
    if (!consentAccepted) {
      onConsentBlocked();
      return;
    }

    try {
      await acknowledgeConsent.mutateAsync({
        termsVersion,
        privacyPolicyVersion,
      });

      const result = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      });

      if (result.error) {
        onError(result.error.message || "Invalid email address or password.");
        return;
      }

      onAuthSuccess();
    } catch (error: unknown) {
      onError(
        error instanceof AuthApiRequestError
          ? error.message
          : "Unable to sign in right now. Please try again.",
      );
    }
  }

  async function handleRegister(values: EmailRegisterValues): Promise<void> {
    onClearError();
    if (!consentAccepted) {
      onConsentBlocked();
      return;
    }

    const e164Mobile = toE164Phone(values.countryCode, values.mobile);

    try {
      await acknowledgeConsent.mutateAsync({
        termsVersion,
        privacyPolicyVersion,
      });

      const result = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        mobile: e164Mobile,
      } as Parameters<typeof authClient.signUp.email>[0]);

      if (result.error) {
        onError(
          result.error.message ||
          "Could not create your account. This email may already be registered.",
        );
        return;
      }

      onAuthSuccess();
    } catch (error: unknown) {
      onError(
        error instanceof AuthApiRequestError
          ? error.message
          : "Unable to create your account right now. Please try again.",
      );
    }
  }

  async function handleForgotPassword(
    values: ForgotPasswordValues,
  ): Promise<void> {
    onClearError();
    setForgotSentTo(null);

    if (!forgotPasswordEnabled) {
      onError(
        forgotPasswordNotice ||
        "Password reset email delivery is not configured on the backend yet.",
      );
      return;
    }

    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: values.email,
        type: "forget-password",
      });

      if (result.error) {
        onError(
          result.error.message ||
          "Could not request a password reset code right now.",
        );
        return;
      }

      setForgotSentTo(values.email);
    } catch {
      onError("Password reset service is currently unavailable.");
    }
  }

  if (mode === "forgot") {
    const isSubmitting = forgotForm.formState.isSubmitting;
    return (
      <form
        noValidate
        onSubmit={(event) =>
          void forgotForm.handleSubmit(handleForgotPassword)(event)
        }
        className="space-y-4"
      >
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0284C7] hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to email sign in
          </button>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Enter your registered email address to receive a password reset code.
          </p>
        </div>

        {!forgotPasswordEnabled && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-200"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              {forgotPasswordNotice ||
                "Backend setup needed: configure EMAIL_PROVIDER_API_KEY and EMAIL_FROM to send password reset codes."}
            </span>
          </div>
        )}

        <div className="space-y-1.5">
          <Label
            htmlFor="forgot-email"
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
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="student@dreamcollege.in"
              aria-invalid={Boolean(forgotForm.formState.errors.email)}
              className="h-11 rounded-xl border-zinc-300 bg-white pr-3.5 pl-10 text-sm transition focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/20 dark:border-zinc-700 dark:bg-zinc-900"
              {...forgotForm.register("email")}
            />
          </div>
          {forgotForm.formState.errors.email && (
            <p className="text-xs text-[#8B252B] dark:text-rose-300">
              {forgotForm.formState.errors.email.message}
            </p>
          )}
        </div>

        {forgotSentTo && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-[#84CC16]/60 bg-[#84CC16]/10 px-3.5 py-3 text-xs text-zinc-800 dark:text-zinc-100"
          >
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-[#4d7c0f] dark:text-[#84CC16]"
              aria-hidden="true"
            />
            <span>
              If an account exists for <strong>{forgotSentTo}</strong>, a
              password reset code has been sent.
            </span>
          </div>
        )}

        <Button
          type="submit"
          disabled={isSubmitting || !forgotPasswordEnabled}
          className="h-11 w-full rounded-xl bg-[#0284C7] text-sm font-semibold text-white shadow-sm hover:bg-[#0284C7]/90 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Sending code…
            </>
          ) : (
            "Send reset code"
          )}
        </Button>
      </form>
    );
  }

  if (mode === "register") {
    const isSubmitting = registerForm.formState.isSubmitting;
    return (
      <form
        noValidate
        onSubmit={(event) =>
          void registerForm.handleSubmit(handleRegister)(event)
        }
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <Label
            htmlFor="register-name"
            className="text-xs font-medium text-zinc-800 dark:text-zinc-200"
          >
            Full name
          </Label>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <Input
              id="register-name"
              type="text"
              autoComplete="name"
              autoCapitalize="words"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Your full name"
              aria-invalid={Boolean(registerForm.formState.errors.name)}
              className="h-11 rounded-xl border-zinc-300 bg-white pr-3.5 pl-10 text-sm transition focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/20 dark:border-zinc-700 dark:bg-zinc-900"
              {...registerForm.register("name")}
            />
          </div>
          {registerForm.formState.errors.name && (
            <p className="text-xs text-[#8B252B] dark:text-rose-300">
              {registerForm.formState.errors.name.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="register-email"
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
              id="register-email"
              type="email"

              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              inputMode="email"
              placeholder="student@dreamcollege.in"
              aria-invalid={Boolean(registerForm.formState.errors.email)}
              className="h-11 rounded-xl border-zinc-300 bg-white pr-3.5 pl-10 text-sm transition focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/20 dark:border-zinc-700 dark:bg-zinc-900"
              {...registerForm.register("email")}
            />
          </div>
          {registerForm.formState.errors.email && (
            <p className="text-xs text-[#8B252B] dark:text-rose-300">
              {registerForm.formState.errors.email.message}
            </p>
          )}
        </div>

        {/* Mobile number collected without blocking OTP verification */}
        <div className="space-y-1.5">
          <Label
            htmlFor="register-mobile"
            className="text-xs font-medium text-zinc-800 dark:text-zinc-200"
          >
            Mobile number
          </Label>
          <div className="flex gap-2">
            <Controller
              control={registerForm.control}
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
                    className="h-11! w-28 shrink-0 rounded-xl border-zinc-300 bg-white px-3 text-sm font-medium focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/20 dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    <SelectValue placeholder="+91" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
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
            <div className="relative min-w-0 flex-1">
              <Smartphone
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <Input
                id="register-mobile"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="98765 43210"
                aria-invalid={Boolean(registerForm.formState.errors.mobile)}
                className="h-11 rounded-xl border-zinc-300 bg-white pr-3.5 pl-10 text-sm transition focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/20 dark:border-zinc-700 dark:bg-zinc-900"
                {...registerForm.register("mobile")}
              />
            </div>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            No OTP required now — you can verify your email and mobile later from your profile.
          </p>
          {(registerForm.formState.errors.countryCode ||
            registerForm.formState.errors.mobile) && (
              <p className="text-xs text-[#8B252B] dark:text-rose-300">
                {registerForm.formState.errors.mobile?.message ??
                  registerForm.formState.errors.countryCode?.message}
              </p>
            )}
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="register-password"
            className="text-xs font-medium text-zinc-800 dark:text-zinc-200"
          >
            Password
          </Label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <Input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              aria-invalid={Boolean(registerForm.formState.errors.password)}
              className="h-11 rounded-xl border-zinc-300 bg-white pr-11 pl-10 text-sm transition focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/20 dark:border-zinc-700 dark:bg-zinc-900"
              {...registerForm.register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {registerForm.formState.errors.password && (
            <p className="text-xs text-[#8B252B] dark:text-rose-300">
              {registerForm.formState.errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full rounded-xl bg-[#0284C7] text-sm font-semibold text-white shadow-sm hover:bg-[#0284C7]/90 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Creating account…
            </>
          ) : (
            <>
              Create Account
              <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="font-semibold text-[#0284C7] hover:underline"
          >
            Sign in
          </button>
        </p>
      </form>
    );
  }

  const isSubmitting = loginForm.formState.isSubmitting;

  return (
    <form
      noValidate
      onSubmit={(event) => void loginForm.handleSubmit(handleLogin)(event)}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <Label
          htmlFor="login-email"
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
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="student@dreamcollege.in"
            aria-invalid={Boolean(loginForm.formState.errors.email)}
            className="h-11 rounded-xl border-zinc-300 bg-white pr-3.5 pl-10 text-sm transition focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/20 dark:border-zinc-700 dark:bg-zinc-900"
            {...loginForm.register("email")}
          />
        </div>
        {loginForm.formState.errors.email && (
          <p className="text-xs text-[#8B252B] dark:text-rose-300">
            {loginForm.formState.errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label
            htmlFor="login-password"
            className="text-xs font-medium text-zinc-800 dark:text-zinc-200"
          >
            Password
          </Label>
          <button
            type="button"
            onClick={() => switchMode("forgot")}
            className="text-xs font-medium text-[#0284C7] hover:underline"
          >
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(loginForm.formState.errors.password)}
            className="h-11 rounded-xl border-zinc-300 bg-white pr-11 pl-10 text-sm transition focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/20 dark:border-zinc-700 dark:bg-zinc-900"
            {...loginForm.register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {loginForm.formState.errors.password && (
          <p className="text-xs text-[#8B252B] dark:text-rose-300">
            {loginForm.formState.errors.password.message}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <Controller
          control={loginForm.control}
          name="rememberMe"
          render={({ field }) => (
            <Checkbox
              id="login-remember-me"
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              className="border-zinc-400 data-checked:border-[#0284C7] data-checked:bg-[#0284C7] data-checked:text-white dark:border-zinc-600"
            />
          )}
        />
        <label
          htmlFor="login-remember-me"
          className="cursor-pointer text-xs text-zinc-600 select-none dark:text-zinc-400"
        >
          Remember me on this device
        </label>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full rounded-xl bg-[#0284C7] text-sm font-semibold text-white shadow-sm hover:bg-[#0284C7]/90 disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Signing in…
          </>
        ) : (
          <>
            Sign in with Email
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </Button>

      <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
        New to DREAM COLLEGE?{" "}
        <button
          type="button"
          onClick={() => switchMode("register")}
          className="font-semibold text-[#0284C7] hover:underline"
        >
          Create account
        </button>
      </p>
    </form>
  );
}
