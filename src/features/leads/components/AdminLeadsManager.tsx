"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  Repeat2,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  useAdminLeads,
  useAdminLeadsStats,
  useDeleteLead,
  useUpdateLeadStatus,
} from "@/features/leads/hooks/use-leads-queries";
import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  formatLeadDate,
  type EnquiryLead,
  type LeadStatus,
} from "@/features/leads/lib/types";
import { LeadsTrendChart } from "@/features/leads/components/LeadsTrendChart";

function statusClass(status: LeadStatus): string {
  if (status === "ENROLLED") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300";
  }
  if (status === "CONTACTED") {
    return "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/50 dark:text-sky-300";
  }
  if (status === "CLOSED") {
    return "border-border bg-muted text-muted-foreground";
  }
  return "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300";
}

type SortKey = "recent" | "repeats" | "name";

export function AdminLeadsManager() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LeadStatus>("ALL");
  const [sortBy, setSortBy] = useState<SortKey>("recent");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EnquiryLead | null>(null);

  const leadsQuery = useAdminLeads();
  const statsQuery = useAdminLeadsStats();
  const updateStatusMutation = useUpdateLeadStatus();
  const deleteMutation = useDeleteLead();

  const items = useMemo(() => leadsQuery.data ?? [], [leadsQuery.data]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((lead) => {
      if (statusFilter !== "ALL" && lead.status !== statusFilter) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.mobile.includes(q) ||
        (lead.course?.toLowerCase().includes(q) ?? false) ||
        lead.source.toLowerCase().includes(q)
      );
    });

    if (sortBy === "repeats") {
      return [...list].sort(
        (a, b) =>
          b.enquiryCount - a.enquiryCount ||
          new Date(b.lastEnquiredAt).getTime() -
            new Date(a.lastEnquiredAt).getTime(),
      );
    }
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [items, search, statusFilter, sortBy]);

  async function handleStatusChange(lead: EnquiryLead, nextStatus: LeadStatus) {
    setFeedback(null);
    setUpdatingId(lead.id);
    try {
      await updateStatusMutation.mutateAsync({ id: lead.id, status: nextStatus });
      setFeedback({
        type: "success",
        text: `Updated "${lead.name}" to ${LEAD_STATUS_LABELS[nextStatus]}.`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not update status.",
      });
    } finally {
      setUpdatingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setFeedback(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setFeedback({
        type: "success",
        text: `Removed lead "${deleteTarget.name}".`,
      });
      setDeleteTarget(null);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not delete lead.",
      });
      setDeleteTarget(null);
    }
  }

  const stats = statsQuery.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Enquiry Leads
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            All enquiries from popup forms &amp; website CTAs. Duplicate mobile
            numbers increment automatically with a repeat count badge.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            void leadsQuery.refetch();
            void statsQuery.refetch();
          }}
          disabled={leadsQuery.isFetching || statsQuery.isFetching}
          className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-medium text-foreground transition hover:bg-muted disabled:opacity-60"
        >
          <RefreshCw
            className={`size-4 ${
              leadsQuery.isFetching || statsQuery.isFetching ? "animate-spin" : ""
            }`}
          />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-destructive-border bg-destructive-soft text-destructive-soft-foreground"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <span className="flex-1">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="rounded p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Unique leads"
          value={stats?.totalLeads ?? 0}
          loading={statsQuery.isPending}
        />
        <KpiCard
          label="Total enquiries"
          value={stats?.totalEnquiries ?? 0}
          loading={statsQuery.isPending}
          accent="amber"
        />
        <KpiCard
          label="Repeat leads"
          value={stats?.repeatLeads ?? 0}
          loading={statsQuery.isPending}
          accent="red"
        />
        <KpiCard
          label="Last 7 days"
          value={stats?.newLast7d ?? 0}
          loading={statsQuery.isPending}
          accent="emerald"
        />
      </div>

      {/* Graph + Source Breakdown */}
      <LeadsTrendChart stats={stats} isLoading={statsQuery.isPending} />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, mobile, course, or source…"
            className="w-full rounded-xl border border-input bg-card py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
          />
        </div>
        <div className="flex flex-wrap gap-2.5 sm:flex-nowrap">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | LeadStatus)
            }
            aria-label="Filter by status"
            className="rounded-xl border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-ring"
          >
            <option value="ALL">All status</option>
            {LEAD_STATUSES.map((st) => (
              <option key={st} value={st}>
                {LEAD_STATUS_LABELS[st]}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Sort leads"
            className="rounded-xl border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-ring"
          >
            <option value="recent">Most recent</option>
            <option value="repeats">Most repeated</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {leadsQuery.isPending ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-14 animate-pulse rounded-xl bg-muted/70"
              />
            ))}
          </div>
        ) : leadsQuery.error ? (
          <div className="p-10 text-center">
            <AlertCircle className="mx-auto size-8 text-destructive" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              Could not load leads
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {leadsQuery.error instanceof Error
                ? leadsQuery.error.message
                : "Make sure backend migrations are applied."}
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-12 text-center">
            <PhoneCall className="mx-auto size-9 text-muted-foreground/60" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              {items.length === 0
                ? "No enquiry leads yet"
                : "No leads match your filters"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Leads submitted from the Enquiry popup appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-5 py-3.5">Name &amp; Course</th>
                  <th className="px-4 py-3.5">Mobile</th>
                  <th className="px-4 py-3.5">Source</th>
                  <th className="px-4 py-3.5 text-center">Enquiries</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Last Enquired</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredItems.map((lead) => {
                  const repeatExtras = lead.enquiryCount - 1;
                  return (
                    <tr
                      key={lead.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-foreground">
                          {lead.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {lead.course ?? "Course not specified"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <a
                          href={`tel:+91${lead.mobile}`}
                          className="font-mono text-xs font-semibold text-primary hover:underline"
                        >
                          +91 {lead.mobile}
                        </a>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {LEAD_SOURCE_LABELS[lead.source] ?? lead.source}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {repeatExtras > 0 ? (
                          <span
                            title={`Submitted ${lead.enquiryCount} times total`}
                            className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:border-amber-700/70 dark:bg-amber-950/60 dark:text-amber-300"
                          >
                            <Repeat2 className="size-3.5" />+{repeatExtras} time
                            {repeatExtras === 1 ? "" : "s"}
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                            1×
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="relative inline-flex items-center">
                          <select
                            value={lead.status}
                            disabled={updatingId === lead.id}
                            aria-label={`Status for ${lead.name}`}
                            onChange={(e) =>
                              void handleStatusChange(
                                lead,
                                e.target.value as LeadStatus,
                              )
                            }
                            className={`rounded-full border px-2.5 py-1 text-xs font-semibold outline-none disabled:opacity-50 ${statusClass(lead.status)}`}
                          >
                            {LEAD_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {LEAD_STATUS_LABELS[st]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs tabular-nums text-muted-foreground">
                        {formatLeadDate(lead.lastEnquiredAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <a
                            href={`tel:+91${lead.mobile}`}
                            title="Call student"
                            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-primary"
                          >
                            <PhoneCall className="size-4" />
                          </a>
                          <a
                            href={`https://wa.me/91${lead.mobile}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chat on WhatsApp"
                            className="rounded-lg p-2 text-muted-foreground hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950/50"
                          >
                            <MessageCircle className="size-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(lead)}
                            title="Delete lead"
                            className="rounded-lg p-2 text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2 className="text-lg font-bold text-foreground">Delete lead?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Remove <strong className="text-foreground">{deleteTarget.name}</strong>{" "}
              (+91 {deleteTarget.mobile}) from the leads list?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteMutation.isPending}
                className="h-9 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={deleteMutation.isPending}
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-destructive px-4 text-sm font-semibold text-destructive-foreground hover:bg-destructive-hover disabled:opacity-60"
              >
                {deleteMutation.isPending && (
                  <LoaderCircle className="size-4 animate-spin" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  loading,
  accent,
}: {
  label: string;
  value: number;
  loading: boolean;
  accent?: "amber" | "red" | "emerald";
}) {
  const dotClass =
    accent === "amber"
      ? "bg-amber-500"
      : accent === "red"
        ? "bg-secondary"
        : accent === "emerald"
          ? "bg-emerald-500"
          : "bg-primary";
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className={`size-2 rounded-full ${dotClass}`} />
        {label}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-foreground">
        {loading ? (
          <span className="inline-block h-7 w-12 animate-pulse rounded bg-muted" />
        ) : (
          value.toLocaleString()
        )}
      </p>
    </div>
  );
}
