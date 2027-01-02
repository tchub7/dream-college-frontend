import Link from "next/link";
import {
  Bell,
  BriefcaseBusiness,
  Clock3,
  Home,
  Images,
  Sparkles,
} from "lucide-react";

interface ComingSoonViewProps {
  badge?: string;
  title?: string;
  description?: string;
  showQuickLinks?: boolean;
}

export function ComingSoonView({
  badge = "Coming Soon",
  title = "This Page Will Be Updated Soon",
  description = "We are actively working on bringing you this content. In the meantime, head back to the homepage or explore our latest notifications, gallery, and career tracks.",
  showQuickLinks = true,
}: ComingSoonViewProps) {
  return (
    <main className="bg-surface text-foreground relative isolate flex min-h-screen w-full items-center justify-center overflow-x-clip px-4 pt-32 pb-20 sm:px-6">
      <div
        aria-hidden="true"
        className="academic-grid pointer-events-none absolute inset-0 z-0 opacity-25 md:opacity-45"
      />

      <section className="border-border bg-card relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border p-7 text-center shadow-lg sm:p-10">
        <div className="bg-primary-soft text-primary border-primary/20 mx-auto inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold tracking-wider uppercase">
          <Sparkles className="size-3.5" aria-hidden="true" />
          <span>{badge}</span>
        </div>

        <div className="bg-accent-soft text-accent-soft-foreground border-accent-border mx-auto mt-6 flex size-16 items-center justify-center rounded-2xl border shadow-xs">
          <Clock3 className="size-8" aria-hidden="true" />
        </div>

        <h1 className="text-foreground mt-6 text-2xl font-black tracking-tight sm:text-4xl">
          {title}
        </h1>

        <p className="text-muted-foreground mx-auto mt-3 max-w-lg text-sm leading-relaxed sm:text-base">
          {description}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold shadow-sm transition-all active:scale-[0.98]"
          >
            <Home className="size-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <Link
            href="/career"
            className="border-border bg-surface text-foreground hover:bg-muted inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition-colors"
          >
            <BriefcaseBusiness className="text-primary size-4" aria-hidden="true" />
            <span>Career Tracks</span>
          </Link>
        </div>

        {showQuickLinks && (
          <div className="border-border mt-8 grid gap-2.5 border-t pt-6 sm:grid-cols-2">
            <Link
              href="/notifications"
              className="border-border bg-surface hover:border-primary/40 hover:bg-muted flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-colors sm:text-sm"
            >
              <Bell className="text-primary size-4" aria-hidden="true" />
              <span>Job Notifications</span>
            </Link>
            <Link
              href="/gallery"
              className="border-border bg-surface hover:border-primary/40 hover:bg-muted flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-colors sm:text-sm"
            >
              <Images className="text-primary size-4" aria-hidden="true" />
              <span>Photo Gallery</span>
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
