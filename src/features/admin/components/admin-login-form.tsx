"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { z } from "zod";
import { AlertCircle, ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import { authClient } from "@/auth/AuthClient";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password."),
});

const REASON_MESSAGES: Record<string, string> = {
  "session-missing":
    "No active admin session cookie was found. Please sign in again (cookies are now routed first-party through this domain).",
  "session-error":
    "Could not verify your previous session with the authentication service. Please sign in again.",
};

export function AdminLoginForm() {
  const searchParams = useSearchParams();
  const reasonKey = searchParams.get("reason") ?? "";
  const redirectNotice = REASON_MESSAGES[reasonKey] ?? null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your sign in details.");
      return;
    }

    setPending(true);
    try {
      const result = await authClient.signIn.email({
        email: parsed.data.email,
        password: parsed.data.password,
        fetchOptions: { credentials: "include" },
      });
      if (result.error) {
        const meta = [
          result.error.status ? `HTTP ${result.error.status}` : null,
          result.error.code ? String(result.error.code) : null,
        ]
          .filter(Boolean)
          .join(" · ");
        const baseMsg =
          result.error.message || "Unable to sign in with these details.";
        setError(meta ? `${baseMsg} (${meta})` : baseMsg);
        return;
      }

      const signedInUser = result.data?.user as
        | { role?: string; isActive?: boolean }
        | undefined;
      if (
        signedInUser?.role &&
        signedInUser.role !== "ADMIN" &&
        signedInUser.role !== "SUPER_ADMIN"
      ) {
        setError(
          `This account has role "${signedInUser.role}". Only ADMIN or SUPER_ADMIN accounts can open the admin panel.`,
        );
        await authClient.signOut({ fetchOptions: { credentials: "include" } });
        return;
      }
      if (signedInUser?.isActive === false) {
        setError(
          "This administrator account is inactive. Contact a super administrator.",
        );
        await authClient.signOut({ fetchOptions: { credentials: "include" } });
        return;
      }

      window.location.assign("/admin");
    } catch (caught: unknown) {
      const detail =
        caught instanceof Error ? caught.message : "Network request failed.";
      setError(`Sign in failed: ${detail}`);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="mt-8 space-y-5">
      {redirectNotice && !error && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{redirectNotice}</span>
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/10"
          placeholder="you@dreamcollege.in"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/10"
          placeholder="Enter your password"
        />
      </div>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? <LoaderCircle className="size-4 animate-spin" /> : <>Continue to admin <ArrowRight className="size-4" /></>}
      </button>
      <p className="text-center text-xs text-muted-foreground">Access is limited to active administrator accounts.</p>
    </form>
  );
}

export function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-[0_20px_80px_-40px_rgba(15,23,42,0.35)] sm:p-9">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldCheck className="size-6" aria-hidden="true" />
        </div>
        <p className="mt-7 text-xs font-semibold tracking-[0.18em] text-primary uppercase">Dream College</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Admin sign in</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in with your administrator account to continue.</p>
        <Suspense fallback={<div className="mt-8 h-48 animate-pulse rounded-xl bg-muted" />}>
          <AdminLoginForm />
        </Suspense>
      </section>
    </main>
  );
}
