"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BriefcaseBusiness,
  GraduationCap,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/auth/AuthClient";
import { Button } from "@/components/ui/button";
import { VerificationBanner } from "@/features/auth/components/VerificationBanner";
import { useVerificationStatus } from "@/features/auth/hooks/use-auth-queries";

function getInitials(name: string | null | undefined, email: string | null | undefined): string {
  const source = name?.trim() || email?.trim() || "Student";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const verificationQuery = useVerificationStatus();

  async function handleSignOut(): Promise<void> {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  if (isPending) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 pt-36 pb-20 sm:px-6">
        <div className="border-border bg-card h-36 animate-pulse rounded-3xl border" />
        <div className="border-border bg-card h-44 animate-pulse rounded-3xl border" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="border-border bg-card h-28 animate-pulse rounded-2xl border" />
          <div className="border-border bg-card h-28 animate-pulse rounded-2xl border" />
          <div className="border-border bg-card h-28 animate-pulse rounded-2xl border" />
        </div>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="mx-auto w-full max-w-xl space-y-4 px-4 pt-36 pb-20">
        <Link
          href="/"
          className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to Home
        </Link>
        <section className="border-border bg-card rounded-3xl border p-8 text-center shadow-sm sm:p-10">
          <div className="bg-primary-soft text-primary mx-auto flex size-14 items-center justify-center rounded-2xl">
            <UserRound className="size-7" aria-hidden="true" />
          </div>
          <h1 className="text-foreground mt-5 text-2xl font-bold tracking-tight">
            Sign in to view your profile
          </h1>
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
            Access your Dream College student portal, review verification status,
            and explore admissions and D-SAT pathways.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              className="bg-cta-enroll text-cta-enroll-foreground hover:bg-cta-enroll-hover h-11 rounded-xl px-6 text-sm font-semibold"
              render={<Link href="/auth/login?next=/profile" />}
            >
              Sign in
            </Button>
            <Button
              variant="outline"
              className="h-11 rounded-xl px-6 text-sm font-semibold"
              render={<Link href="/career" />}
            >
              Explore Career Tracks
            </Button>
          </div>
        </section>
      </main>
    );
  }

  const user = session.user as typeof session.user & { role?: string };
  const role = (user.role ?? "USER").toUpperCase();
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";
  const initials = getInitials(user.name, user.email);
  const emailVerified = verificationQuery.data?.emailVerified ?? user.emailVerified;
  const mobileVerified = verificationQuery.data?.phoneNumberVerified ?? false;

  return (
    <div className="relative isolate min-h-screen w-full overflow-x-clip">
      <div
        aria-hidden="true"
        className="academic-grid pointer-events-none absolute inset-0 z-0 opacity-25 md:opacity-45"
      />

      <main className="relative z-10 mx-auto w-full max-w-5xl space-y-6 px-4 pt-36 pb-20 sm:px-6">
        <Link
          href="/"
          className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to Home
        </Link>

        {/* Identity Header */}
        <section className="border-border bg-card rounded-3xl border p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="bg-primary text-primary-foreground flex size-16 shrink-0 items-center justify-center rounded-2xl text-xl font-black tracking-wide shadow-sm"
              >
                {initials}
              </span>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-foreground truncate text-2xl font-bold tracking-tight">
                    {user.name || "Student"}
                  </h1>
                  <span className="border-border bg-surface-subtle text-foreground inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold">
                    <ShieldCheck className="text-primary size-3" aria-hidden="true" />
                    {role.replace("_", " ")}
                  </span>
                </div>
                <p className="text-muted-foreground truncate text-sm">
                  {user.email}
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-medium">
                  <span
                    className={
                      emailVerified
                        ? "bg-success/15 text-success-soft-foreground dark:text-success rounded-full px-2.5 py-0.5"
                        : "bg-warning-soft text-warning-soft-foreground rounded-full px-2.5 py-0.5"
                    }
                  >
                    Email: {emailVerified ? "Verified" : "Unverified"}
                  </span>
                  <span
                    className={
                      mobileVerified
                        ? "bg-success/15 text-success-soft-foreground dark:text-success rounded-full px-2.5 py-0.5"
                        : "bg-warning-soft text-warning-soft-foreground rounded-full px-2.5 py-0.5"
                    }
                  >
                    Mobile: {mobileVerified ? "Verified" : "Unverified"}
                  </span>
                </div>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={signingOut}
              onClick={() => void handleSignOut()}
              className="h-10 shrink-0 rounded-xl px-4 text-xs font-semibold"
            >
              <LogOut className="size-4" aria-hidden="true" />
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </section>

        {/* Non-blocking Lazy Verification Banner */}
        <VerificationBanner />

        {/* Quick Links */}
        <section aria-label="Quick links" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {isAdmin && (
            <Link
              href="/admin"
              className="border-primary/35 bg-primary-soft hover:border-primary group flex flex-col justify-between rounded-2xl border p-5 transition-colors"
            >
              <div className="space-y-2">
                <span className="bg-primary text-primary-foreground inline-flex size-10 items-center justify-center rounded-xl">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-foreground text-base font-bold">
                  Admin Dashboard
                </h2>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Manage users, roles, media uploads, and platform overview.
                </p>
              </div>
              <span className="text-primary mt-4 inline-flex items-center gap-1 text-xs font-semibold">
                Open workspace
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          )}

          <Link
            href="/career"
            className="border-border bg-card hover:border-primary/40 group flex flex-col justify-between rounded-2xl border p-5 transition-colors"
          >
            <div className="space-y-2">
              <span className="bg-accent-soft text-accent-soft-foreground inline-flex size-10 items-center justify-center rounded-xl">
                <BriefcaseBusiness className="size-5" aria-hidden="true" />
              </span>
              <h2 className="text-foreground text-base font-bold">
                Career Tracks
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Explore Indian Army, Navy, Air Force, NEET &amp; IIT-JEE pathways.
              </p>
            </div>
            <span className="text-primary mt-4 inline-flex items-center gap-1 text-xs font-semibold">
              View tracks
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/career/neet-jee#admission-form"
            className="border-border bg-card hover:border-primary/40 group flex flex-col justify-between rounded-2xl border p-5 transition-colors"
          >
            <div className="space-y-2">
              <span className="bg-info-soft text-info-soft-foreground inline-flex size-10 items-center justify-center rounded-xl">
                <Award className="size-5" aria-hidden="true" />
              </span>
              <h2 className="text-foreground text-base font-bold">
                D-SAT &amp; Admissions
              </h2>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Register for up to 50% scholarship or start an admission enquiry.
              </p>
            </div>
            <span className="text-primary mt-4 inline-flex items-center gap-1 text-xs font-semibold">
              Apply now
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>

          {!isAdmin && (
            <Link
              href="/about"
              className="border-border bg-card hover:border-primary/40 group flex flex-col justify-between rounded-2xl border p-5 transition-colors"
            >
              <div className="space-y-2">
                <span className="bg-secondary-soft text-secondary-soft-foreground inline-flex size-10 items-center justify-center rounded-xl">
                  <GraduationCap className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-foreground text-base font-bold">
                  About Dream College
                </h2>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  20-year legacy, 3 Karimnagar campuses, and monitoring approach.
                </p>
              </div>
              <span className="text-primary mt-4 inline-flex items-center gap-1 text-xs font-semibold">
                Learn more
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          )}
        </section>
      </main>
    </div>
  );
}
