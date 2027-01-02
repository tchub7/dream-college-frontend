"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5 py-12 text-foreground">
      <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-7 text-center shadow-sm">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300">
          <AlertCircle className="size-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-xl font-semibold tracking-tight">
          Admin page encountered an error
        </h1>
        <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-mono text-xs break-words text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {error.message || "An unexpected error occurred while loading this admin page."}
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-[11px] text-muted-foreground">
            Digest: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/admin/login"
            className="inline-flex h-10 items-center rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
          >
            Back to sign in
          </Link>
        </div>
      </section>
    </main>
  );
}
