import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function AdminNotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><ShieldAlert className="size-6" /></span>
      <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">Admin workspace</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">The admin page you requested could not be found.</p>
      <Link href="/admin" className="mt-5 inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold hover:bg-muted"><ArrowLeft className="size-3.5" /> Back to overview</Link>
    </main>
  );
}
