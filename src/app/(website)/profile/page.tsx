"use client";

import Link from "next/link";
import { LoaderCircle, UserRound } from "lucide-react";
import { authClient } from "@/auth/AuthClient";
import { Button } from "@/components/ui/button";
import { VerificationBanner } from "@/features/auth/components/VerificationBanner";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-4xl items-center justify-center px-4 pt-36 pb-20">
        <LoaderCircle className="size-6 animate-spin text-[#0284C7]" aria-label="Loading profile" />
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 pt-36 pb-20">
        <section className="rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#0284C7]/10 text-[#0284C7]">
            <UserRound className="size-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight">
            Sign in to view your profile
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Access your DREAM COLLEGE account details and verify your email or mobile number.
          </p>
          <Button
            className="mt-6 h-10 rounded-xl bg-[#0284C7] px-6 text-sm font-semibold text-white hover:bg-[#0284C7]/90"
            render={<Link href="/auth/login?next=/profile" />}
          >
            Sign in
          </Button>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 pt-36 pb-20 sm:px-6">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#0284C7]/10 text-[#0284C7]">
            <UserRound className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight">
              {session.user.name || "Student"}
            </h1>
            <p className="truncate text-sm text-zinc-600 dark:text-zinc-400">
              {session.user.email}
            </p>
          </div>
        </div>
      </section>

      <VerificationBanner />
    </main>
  );
}
