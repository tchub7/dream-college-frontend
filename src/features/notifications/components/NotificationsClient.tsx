"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  IndianRupee,
  ListChecks,
  MapPin,
  Paperclip,
  Pin,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  useNotificationDetail,
  usePublicNotifications,
} from "@/features/notifications/hooks/use-notifications-queries";
import {
  CATEGORY_LABELS,
  NOTIFICATION_CATEGORIES,
  formatShortDate,
  isSafeHttpUrl,
  type NotificationAttachment,
  type NotificationCategory,
  type NotificationStatus,
} from "@/features/notifications/lib/types";

function formatBytes(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function statusBadge(status: NotificationStatus): {
  label: string;
  className: string;
} {
  if (status === "ACTIVE") {
    return {
      label: "Active",
      className:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300",
    };
  }
  if (status === "CLOSED") {
    return {
      label: "Closed",
      className: "border-border bg-muted text-muted-foreground",
    };
  }
  return {
    label: "Draft",
    className:
      "border-warning-border bg-warning-soft text-warning-soft-foreground",
  };
}

function NotificationDetailView({ idOrSlug }: { idOrSlug: string }) {
  const { data: item, isPending, error } = useNotificationDetail(idOrSlug);
  const [lightboxImage, setLightboxImage] =
    useState<NotificationAttachment | null>(null);

  if (isPending) {
    return (
      <main className="min-h-screen bg-surface px-4 pt-28 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl animate-pulse space-y-5">
          <div className="h-5 w-40 rounded bg-muted" />
          <div className="h-52 rounded-2xl bg-card ring-1 ring-border" />
          <div className="h-64 rounded-2xl bg-card ring-1 ring-border" />
        </div>
      </main>
    );
  }

  if (error || !item) {
    return (
      <main className="min-h-screen bg-surface px-4 pt-28 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/notifications"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to Notifications
          </Link>
          <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
            <AlertCircle className="mx-auto size-10 text-secondary" />
            <h1 className="mt-4 text-xl font-bold text-foreground">
              Notification Not Found
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "This job notification may have been removed or is not yet published."}
            </p>
            <Link
              href="/notifications"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
            >
              View All Notifications
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const badge = statusBadge(item.status);
  const imageAttachments = item.attachments.filter((a) =>
    a.contentType.startsWith("image/"),
  );
  const pdfAttachments = item.attachments.filter(
    (a) => a.contentType === "application/pdf",
  );
  const metadataCards = [
    { label: "Vacancies", value: item.vacancies, icon: Users },
    { label: "Qualification", value: item.qualification, icon: GraduationCap },
    { label: "Age Limit", value: item.ageLimit, icon: Clock },
    { label: "Salary / Pay Scale", value: item.salary, icon: IndianRupee },
    { label: "Application Fee", value: item.applicationFee, icon: Briefcase },
    { label: "Location / Zone", value: item.location, icon: MapPin },
  ].filter((entry) => Boolean(entry.value));

  return (
    <main className="min-h-screen bg-surface px-4 pt-28 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/notifications"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to All Notifications
        </Link>

        <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {/* Header Banner */}
          <div className="bg-gradient-to-br from-brand-navy-deep via-brand-navy to-brand-navy-mid px-6 py-8 text-white sm:px-8 sm:py-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-white">
                <ShieldCheck className="size-3.5 text-brand-gold" />
                {CATEGORY_LABELS[item.category]}
              </span>
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                  item.status === "ACTIVE"
                    ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-100"
                    : "border-white/25 bg-white/10 text-white/90"
                }`}
              >
                {badge.label}
              </span>
              {item.isPinned && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-brand-navy-deep">
                  <Pin className="size-3" />
                  Pinned
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl leading-tight font-bold sm:text-3xl">
              {item.title}
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-200">
              {item.organization}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
              {item.summary}
            </p>

            {/* Quick CTA buttons in header */}
            {(isSafeHttpUrl(item.applyUrl) || isSafeHttpUrl(item.pdfUrl)) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {isSafeHttpUrl(item.applyUrl) && (
                  <a
                    href={item.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-gold px-5 text-sm font-bold text-brand-navy-deep transition hover:bg-brand-gold-hover"
                  >
                    Official / Apply Link
                    <ExternalLink className="size-4" />
                  </a>
                )}
                {isSafeHttpUrl(item.pdfUrl) && (
                  <a
                    href={item.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    <FileText className="size-4" />
                    Notification PDF Link
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Key Dates Strip */}
          <div className="grid grid-cols-2 divide-y divide-border border-b border-border bg-surface-subtle/60 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <DateBox
              label="Published"
              value={formatShortDate(item.publishedAt)}
            />
            <DateBox label="Start Date" value={item.startDate ?? "Announced"} />
            <DateBox
              label="Last Date"
              value={item.lastDate ?? "See PDF"}
              highlight={Boolean(item.lastDate)}
            />
            <DateBox label="Exam / Rally Date" value={item.examDate ?? "TBA"} />
          </div>

          {/* Body Content */}
          <div className="space-y-8 p-6 sm:p-8">
            {/* Key Details Grid */}
            {metadataCards.length > 0 && (
              <section>
                <h2 className="text-base font-bold text-foreground">
                  Key Job Details
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {metadataCards.map(({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-xl border border-border bg-surface p-4"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <Icon className="size-4 text-primary" />
                        {label}
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-foreground">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Full Description */}
            <section>
              <h2 className="text-base font-bold text-foreground">
                Full Notification Details
              </h2>
              <p className="mt-3 text-sm leading-7 whitespace-pre-line text-muted-foreground">
                {item.description}
              </p>
            </section>

            {/* Requirements Checklist */}
            {item.requirements.length > 0 && (
              <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <ListChecks className="size-5 text-primary" />
                  <h2 className="text-base font-bold text-foreground">
                    Requirements & Documents
                  </h2>
                </div>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {item.requirements.map((req, idx) => (
                    <li
                      key={`${req}-${idx}`}
                      className="flex items-start gap-2.5 text-sm text-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Selection Process */}
            {item.selectionProcess && (
              <section>
                <h2 className="text-base font-bold text-foreground">
                  Selection Process
                </h2>
                <p className="mt-2.5 rounded-xl border border-border bg-surface p-4 text-sm leading-7 whitespace-pre-line text-muted-foreground">
                  {item.selectionProcess}
                </p>
              </section>
            )}

            {/* Attachments (Images + PDFs, up to 3) */}
            {item.attachments.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <Paperclip className="size-5 text-primary" />
                  <h2 className="text-base font-bold text-foreground">
                    Attached Files ({item.attachments.length})
                  </h2>
                </div>

                {imageAttachments.length > 0 && (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {imageAttachments.map((img) =>
                      isSafeHttpUrl(img.url) ? (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => setLightboxImage(img)}
                          className="group overflow-hidden rounded-xl border border-border bg-surface text-left transition hover:border-primary/60 hover:shadow-md"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt={img.name}
                            className="h-52 w-full bg-muted object-cover transition duration-300 group-hover:scale-[1.02]"
                          />
                          <div className="flex items-center justify-between gap-2 p-3">
                            <span className="truncate text-xs font-medium text-foreground">
                              {img.name}
                            </span>
                            <span className="shrink-0 text-[11px] text-muted-foreground">
                              {formatBytes(img.size)}
                            </span>
                          </div>
                        </button>
                      ) : null,
                    )}
                  </div>
                )}

                {pdfAttachments.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {pdfAttachments.map((pdf) =>
                      isSafeHttpUrl(pdf.url) ? (
                        <div
                          key={pdf.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
                              <FileText className="size-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {pdf.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                PDF · {formatBytes(pdf.size)}
                              </p>
                            </div>
                          </div>
                          <a
                            href={pdf.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
                          >
                            <Download className="size-3.5" />
                            Open PDF
                          </a>
                        </div>
                      ) : null,
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Footer Action Strip */}
            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
              {isSafeHttpUrl(item.applyUrl) && (
                <a
                  href={item.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-cta-enroll px-5 text-sm font-semibold text-cta-enroll-foreground transition hover:bg-cta-enroll-hover"
                >
                  Apply / Official Website
                  <ExternalLink className="size-4" />
                </a>
              )}
              {isSafeHttpUrl(item.pdfUrl) && (
                <a
                  href={item.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition hover:bg-muted"
                >
                  <FileText className="size-4 text-secondary" />
                  External PDF Link
                </a>
              )}
              <Link
                href="/notifications"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                All Notifications
              </Link>
            </div>
          </div>
        </article>
      </div>

      {/* Image Lightbox */}
      {lightboxImage && isSafeHttpUrl(lightboxImage.url) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-slate-900 p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-3 px-2 text-white">
              <p className="truncate text-sm font-medium">
                {lightboxImage.name}
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxImage.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                >
                  Open original
                  <ExternalLink className="size-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  aria-label="Close image preview"
                  className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImage.url}
              alt={lightboxImage.name}
              className="mx-auto max-h-[78vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </main>
  );
}

function DateBox({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="px-5 py-4">
      <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={`mt-1 text-sm font-bold ${
          highlight ? "text-secondary" : "text-foreground"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export function NotificationsClient() {
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("id");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "ALL" | NotificationCategory
  >("ALL");

  const { data: items = [], isPending, error, refetch } =
    usePublicNotifications();

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.qualification?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, search, selectedCategory]);

  if (selectedId) {
    return <NotificationDetailView idOrSlug={selectedId} />;
  }

  return (
    <main className="min-h-screen bg-surface px-4 pt-28 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Hero Header */}
        <section className="overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-brand-navy-deep via-brand-navy to-brand-navy-mid px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-slate-300 transition hover:text-white"
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Link>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold/15 px-3 py-1 text-xs font-semibold text-brand-gold">
                <Bell className="size-3.5" />
                Live Job & Exam Alerts
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
                Job Notifications & Updates
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                Latest Indian Army, Navy, Air Force, Defence, NEET/IIT-JEE,
                Police, and Government recruitment notifications with dates,
                eligibility requirements, PDFs, and official links.
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-xs">
              <p className="text-2xl font-bold text-brand-gold">
                {items.length}
              </p>
              <p className="text-[11px] font-medium text-slate-200">
                Published Updates
              </p>
            </div>
          </div>
        </section>

        {/* Search & Category Filter */}
        <section className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job title, organization, or qualification…"
              className="w-full rounded-xl border border-input bg-surface py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground transition outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === "ALL"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              All
            </button>
            {NOTIFICATION_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === category
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {CATEGORY_LABELS[category]}
              </button>
            ))}
          </div>
        </section>

        {/* List / Loading / Error / Empty */}
        {isPending ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((card) => (
              <div
                key={card}
                className="h-44 animate-pulse rounded-2xl border border-border bg-card"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <AlertCircle className="mx-auto size-9 text-secondary" />
            <h2 className="mt-3 text-base font-bold text-foreground">
              Unable to load notifications
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "Please try again in a moment."}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 inline-flex h-9 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              Retry
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center">
            <Bell className="mx-auto size-10 text-muted-foreground/60" />
            <h2 className="mt-3 text-base font-bold text-foreground">
              {items.length === 0
                ? "No notifications published yet"
                : "No matching notifications found"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {items.length === 0
                ? "Check back soon for new Defence, NEET/IIT-JEE, and Government job alerts."
                : "Try clearing your search or choosing another category."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredItems.map((item) => {
              const badge = statusBadge(item.status);
              return (
                <Link
                  key={item.id}
                  href={`/notifications?id=${encodeURIComponent(item.slug)}`}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-accent-border hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary-soft-foreground">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      {item.isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-soft-foreground">
                          <Pin className="size-3" />
                          Pinned
                        </span>
                      )}
                    </div>

                    <h2 className="mt-3 text-lg leading-snug font-bold text-foreground transition group-hover:text-primary">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">
                      {item.organization}
                    </p>
                    <p className="mt-2.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
                      {item.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
                      {item.vacancies && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle px-2.5 py-1">
                          <Users className="size-3.5 text-primary" />
                          {item.vacancies}
                        </span>
                      )}
                      {item.qualification && (
                        <span className="inline-flex max-w-[220px] items-center gap-1 truncate rounded-lg bg-surface-subtle px-2.5 py-1">
                          <GraduationCap className="size-3.5 shrink-0 text-primary" />
                          <span className="truncate">{item.qualification}</span>
                        </span>
                      )}
                      {item.attachments.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle px-2.5 py-1">
                          <Paperclip className="size-3.5 text-primary" />
                          {item.attachments.length} file
                          {item.attachments.length === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-border pt-3.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <CalendarDays className="size-3.5" />
                      {item.lastDate ? (
                        <>
                          Last Date:{" "}
                          <strong className="font-semibold text-secondary">
                            {item.lastDate}
                          </strong>
                        </>
                      ) : (
                        <>Published {formatShortDate(item.publishedAt)}</>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:underline">
                      View Details
                      <ExternalLink className="size-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
