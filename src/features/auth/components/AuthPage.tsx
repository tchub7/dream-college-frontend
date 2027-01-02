"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/auth/AuthClient";
import ThemeToggle from "@/provider/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  useAuthCapabilities,
  useConsentStatus,
  useSaveAuthenticatedConsent,
} from "@/features/auth/hooks/use-auth-queries";
import {
  AuthApiRequestError,
  FALLBACK_CAPABILITIES,
} from "@/features/auth/lib/auth-api";
import { getSafeCallbackPath } from "@/features/auth/lib/schemas";
import { useAuthUiStore } from "@/features/auth/store/use-auth-ui-store";
import { AuthDivider } from "@/features/auth/components/AuthDivider";
import { AuthMethodSelector } from "@/features/auth/components/AuthMethodSelector";
import { EmailLoginForm } from "@/features/auth/components/EmailLoginForm";
import { EmailOtpLoginForm } from "@/features/auth/components/EmailOtpLoginForm";
import { FacebookLoginButton } from "@/features/auth/components/FacebookLoginButton";
import { GoogleLoginButton } from "@/features/auth/components/GoogleLoginButton";
import { PrivacyPolicyModal } from "@/features/auth/components/PrivacyPolicyModal";
import { TermsConsent } from "@/features/auth/components/TermsConsent";
import { TermsModal } from "@/features/auth/components/TermsModal";
import { InstagramLoginButton } from "./InstaLoginButton";

function mapCallbackError(errorParam: string | null): string | null {
  if (!errorParam) return null;
  if (errorParam === "oauth_failed") {
    return "Social sign-in could not be completed. Please accept the Terms & Conditions and try again.";
  }
  if (errorParam === "access_denied") {
    return "Sign-in was cancelled. You can try again whenever you are ready.";
  }
  return "Authentication could not be completed. Please try again.";
}

export function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackPath = getSafeCallbackPath(
    searchParams.get("next") ?? searchParams.get("callbackURL"),
  );
  const urlError = mapCallbackError(searchParams.get("error"));

  const { data: session, isPending: sessionPending } = authClient.useSession();
  const hasSessionUser = !sessionPending && Boolean(session?.user);

  const capabilitiesQuery = useAuthCapabilities();
  const consentStatusQuery = useConsentStatus(hasSessionUser);
  const saveConsentMutation = useSaveAuthenticatedConsent();

  const capabilities = capabilitiesQuery.data ?? FALLBACK_CAPABILITIES;
  const capabilitiesError = capabilitiesQuery.isError
    ? capabilitiesQuery.error instanceof AuthApiRequestError
      ? capabilitiesQuery.error.message
      : "Could not verify available authentication providers from the backend right now."
    : null;

  const method = useAuthUiStore((state) => state.method);
  const setMethod = useAuthUiStore((state) => state.setMethod);
  const consentAccepted = useAuthUiStore((state) => state.consentAccepted);
  const setConsentAccepted = useAuthUiStore((state) => state.setConsentAccepted);
  const authError = useAuthUiStore((state) => state.authError);
  const setAuthError = useAuthUiStore((state) => state.setAuthError);
  const blockForConsent = useAuthUiStore((state) => state.blockForConsent);
  const termsOpen = useAuthUiStore((state) => state.termsOpen);
  const setTermsOpen = useAuthUiStore((state) => state.setTermsOpen);
  const privacyOpen = useAuthUiStore((state) => state.privacyOpen);
  const setPrivacyOpen = useAuthUiStore((state) => state.setPrivacyOpen);
  const resetAuthUi = useAuthUiStore((state) => state.reset);

  const needsPolicyReconsent =
    hasSessionUser &&
    Boolean(consentStatusQuery.data && !consentStatusQuery.data.upToDate);
  const checkingExistingConsent =
    hasSessionUser && consentStatusQuery.isPending;

  const displayedError =
    authError ??
    (consentStatusQuery.error instanceof AuthApiRequestError
      ? consentStatusQuery.error.message
      : consentStatusQuery.isError
        ? "Could not verify your legal consent status."
        : urlError);

  const requiredTermsVersion =
    consentStatusQuery.data?.requiredTermsVersion ?? capabilities.termsVersion;
  const requiredPrivacyVersion =
    consentStatusQuery.data?.requiredPrivacyPolicyVersion ??
    capabilities.privacyPolicyVersion;

  useEffect(() => {
    if (hasSessionUser && consentStatusQuery.data?.upToDate) {
      router.replace(callbackPath);
      router.refresh();
    }
  }, [callbackPath, consentStatusQuery.data?.upToDate, hasSessionUser, router]);

  function handleAuthSuccess(): void {
    resetAuthUi();
    router.replace(callbackPath);
    router.refresh();
  }

  async function handleSaveUpdatedConsent(): Promise<void> {
    if (!consentAccepted) {
      blockForConsent();
      return;
    }

    setAuthError(null);
    try {
      await saveConsentMutation.mutateAsync({
        termsVersion: requiredTermsVersion,
        privacyPolicyVersion: requiredPrivacyVersion,
      });
      resetAuthUi();
      router.replace(callbackPath);
      router.refresh();
    } catch (error: unknown) {
      setAuthError(
        error instanceof AuthApiRequestError
          ? error.message
          : "Could not save your updated consent.",
      );
    }
  }

  async function handleSignOut(): Promise<void> {
    await authClient.signOut();
    resetAuthUi();
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 dark:bg-[#09090B] dark:text-zinc-100">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* LEFT BRAND PANEL (Desktop) */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0c1d38] p-10 text-white lg:flex xl:p-14">
          <Image
            src="/dda-images/dream-campus.png"
            alt="DREAM COLLEGE Campus"
            fill
            priority
            sizes="50vw"
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-[#091830]/75" aria-hidden="true" />
          <div
            className="absolute inset-x-0 top-0 h-1 bg-[#D4AF37]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
                <Image
                  src="/college-logo/dream-logo.png"
                  alt="DREAM COLLEGE Logo"
                  width={36}
                  height={36}
                  className="size-full object-contain"
                />
              </div>
              <div>
                <p className="text-sm font-bold tracking-[0.14em] text-white uppercase">
                  DREAM COLLEGE
                </p>
                <p className="text-[11px] text-zinc-300">
                  Junior College · Defence Academy
                </p>
              </div>
            </Link>
          </div>

          <div className="relative z-10 max-w-lg space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-medium text-[#f5df8a]">
              <GraduationCap className="size-3.5" aria-hidden="true" />
              <span>Excellence in Education &amp; Career Readiness</span>
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
              Your Future Begins Here.
            </h1>

            <p className="text-base leading-7 text-zinc-200/90">
              Sign in once with Google, Facebook, Password, or Email OTP. Access
              the portal immediately and verify your email or mobile number
              whenever you are ready.
            </p>

            <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-6 text-xs">
              <div className="space-y-1">
                <p className="font-semibold text-[#D4AF37]">Unified Account</p>
                <p className="text-zinc-300">
                  Automatic account linking across Google, Facebook &amp; email.
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-[#84CC16]">Protected Access</p>
                <p className="text-zinc-300">
                  Hashed OTPs, consent auditing &amp; rate-limited endpoints.
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-zinc-300/80">
            <span>© {new Date().getFullYear()} DREAM COLLEGE</span>
            <div className="flex items-center gap-4">
              <Link href="/terms" className="hover:text-white hover:underline">
                Terms
              </Link>
              <Link
                href="/privacy-policy"
                className="hover:text-white hover:underline"
              >
                Privacy
              </Link>
            </div>
          </div>
        </aside>

        {/* RIGHT AUTH PANEL */}
        <main className="flex flex-col px-5 py-6 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 transition hover:text-[#0284C7] dark:text-zinc-400 dark:hover:text-[#38bdf8]"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to website
            </Link>
            <ThemeToggle />
          </div>

          {/* Mobile brand header */}
          <div className="mt-6 flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-xl border border-zinc-200 bg-white p-1.5 dark:border-zinc-800">
              <Image
                src="/college-logo/dream-logo.png"
                alt="DREAM COLLEGE Logo"
                width={32}
                height={32}
                className="size-full object-contain"
              />
            </div>
            <div>
              <p className="text-sm font-bold tracking-[0.12em] uppercase">
                DREAM COLLEGE
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Your Future Begins Here.
              </p>
            </div>
          </div>

          <div className="mx-auto my-auto w-full max-w-md py-8 lg:py-10">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-950">
              {checkingExistingConsent ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                  <LoaderCircle
                    className="size-6 animate-spin text-[#0284C7]"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium">
                    Checking your account status…
                  </p>
                </div>
              ) : needsPolicyReconsent && session?.user ? (
                <div className="space-y-5">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-[#0284C7]/10 text-[#0284C7]">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold tracking-tight">
                      Updated Policy Consent
                    </h2>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      Signed in as{" "}
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {session.user.email || session.user.name}
                      </span>
                      . Please accept the latest policy version to continue.
                    </p>
                  </div>

                  {displayedError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-[#8B252B]/40 bg-[#8B252B]/5 px-3.5 py-3 text-xs font-medium text-[#8B252B] dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                    >
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{displayedError}</span>
                    </div>
                  )}

                  <TermsConsent
                    termsVersionOverride={requiredTermsVersion}
                    privacyPolicyVersionOverride={requiredPrivacyVersion}
                  />

                  <Button
                    type="button"
                    disabled={saveConsentMutation.isPending || !consentAccepted}
                    onClick={() => void handleSaveUpdatedConsent()}
                    className="h-11 w-full rounded-xl bg-[#0284C7] text-sm font-semibold text-white hover:bg-[#0284C7]/90 disabled:opacity-60"
                  >
                    {saveConsentMutation.isPending ? (
                      <>
                        <LoaderCircle
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                        Saving consent…
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                        Accept &amp; Continue
                      </>
                    )}
                  </Button>

                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="w-full text-center text-xs font-medium text-zinc-500 hover:text-zinc-800 hover:underline dark:text-zinc-400 dark:hover:text-zinc-200"
                  >
                    Sign out and use another account
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8B252B] uppercase dark:text-[#D4AF37]">
                      Student &amp; Applicant Portal
                    </p>
                    <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                      Welcome to DREAM COLLEGE
                    </h2>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      Sign in securely to continue your learning journey.
                    </p>
                  </div>



                  {displayedError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-[#8B252B]/40 bg-[#8B252B]/5 px-3.5 py-3 text-xs font-medium text-[#8B252B] dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                    >
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{displayedError}</span>
                    </div>
                  )}




                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <GoogleLoginButton
                      callbackPath={callbackPath}
                      showSetupNotice={false}
                    />
                    <InstagramLoginButton
                      callbackPath={callbackPath}
                      showSetupNotice={false}
                    />
                    <FacebookLoginButton
                      callbackPath={callbackPath}
                      showSetupNotice={false}
                    />
                  </div>
                  {capabilitiesError && (
                    <div
                      role="status"
                      className="flex items-start gap-2.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/35 dark:text-amber-200"
                    >
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{`${capabilitiesError}`}</span>
                    </div>
                  )}
                  <TermsConsent />
                  <AuthDivider label="OR CONTINUE WITH" />

                  <AuthMethodSelector value={method} onChange={setMethod} />
                  <div
                    role="tabpanel"
                    id={`auth-panel-${method}`}
                    aria-labelledby={`auth-tab-${method}`}
                  >
                    {method === "password" ? (
                      <EmailLoginForm onAuthSuccess={handleAuthSuccess} />
                    ) : (
                      <EmailOtpLoginForm onAuthSuccess={handleAuthSuccess} />
                    )}
                  </div>



                </div>
              )}
            </div>

            <p className="mt-5 text-center text-xs text-zinc-500 dark:text-zinc-400">
              Administrator?{" "}
              <Link
                href="/admin/login"
                className="font-medium text-[#0284C7] hover:underline"
              >
                Admin sign in
              </Link>
            </p>
          </div>
        </main>
      </div>

      <TermsModal
        open={termsOpen}
        onOpenChange={setTermsOpen}
        version={requiredTermsVersion}
        onAccept={() => setConsentAccepted(true)}
      />
      <PrivacyPolicyModal
        open={privacyOpen}
        onOpenChange={setPrivacyOpen}
        version={requiredPrivacyVersion}
        onAccept={() => setConsentAccepted(true)}
      />
    </div>
  );
}
