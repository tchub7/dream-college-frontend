"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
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
import { exportLeadsToExcel } from "@/features/leads/lib/export-excel";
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
type DatePreset =
  | "all"
  | "today"
  | "last-week"
  | "last-month"
  | "last-6-months"
  | "custom";

const DATE_PRESETS: readonly { id: DatePreset; label: string }[] = [
  { id: "all", label: "All Time" },
  { id: "today", label: "Today" },
  { id: "last-week", label: "Last Week" },
  { id: "last-month", label: "Last Month" },
  { id: "last-6-months", label: "Last 6 Months" },
  { id: "custom", label: "Custom" },
];

type WingTag = {
  id: string;
  label: string;
  match: readonly string[];
  activeClass: string;
};

const WING_TAGS: readonly WingTag[] = [
  {
    id: "army",
    label: "Army",
    match: ["army", "nda", "agniveer army", "tes"],
    activeClass: "border-army bg-army text-army-foreground",
  },
  {
    id: "navy",
    label: "Navy",
    match: ["navy", "coast guard", "ssr", "mr"],
    activeClass: "border-navy-wing bg-navy-wing text-navy-wing-foreground",
  },
  {
    id: "airforce",
    label: "Air Force",
    match: ["air force", "airforce", "vayu", "afcat"],
    activeClass: "border-airforce bg-airforce text-airforce-foreground",
  },
  {
    id: "neet",
    label: "NEET UG",
    match: ["neet", "bipc", "medical"],
    activeClass: "border-rose-600 bg-rose-600 text-white",
  },
  {
    id: "jee",
    label: "IIT-JEE",
    match: ["iit", "jee", "eapcet", "mpc"],
    activeClass: "border-sky-600 bg-sky-600 text-white",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    match: ["intermediate", "inter", "cec", "mec"],
    activeClass: "border-primary bg-primary text-primary-foreground",
  },
];

function matchesWingTag(lead: EnquiryLead, tagId: string): boolean {
  const tag = WING_TAGS.find((entry) => entry.id === tagId);
  if (!tag) return true;
  const haystack = `${lead.course ?? ""} ${lead.source}`.toLowerCase();
  return tag.match.some((kw) => haystack.includes(kw));
}

function getLeadWingBadge(
  lead: EnquiryLead,
): { label: string; className: string } | null {
  const haystack = `${lead.course ?? ""} ${lead.source}`.toLowerCase();
  if (haystack.includes("air force") || haystack.includes("airforce") || haystack.includes("vayu") || haystack.includes("afcat")) {
    return { label: "Air Force", className: "bg-airforce-soft text-airforce-soft-foreground border-airforce-border" };
  }
  if (haystack.includes("navy") || haystack.includes("coast guard")) {
    return { label: "Navy", className: "bg-navy-wing-soft text-navy-wing-soft-foreground border-navy-wing-border" };
  }
  if (haystack.includes("army") || haystack.includes("nda")) {
    return { label: "Army", className: "bg-army-soft text-army-soft-foreground border-army-border" };
  }
  if (haystack.includes("neet") || haystack.includes("bipc")) {
    return { label: "NEET UG", className: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60" };
  }
  if (haystack.includes("iit") || haystack.includes("jee") || haystack.includes("eapcet")) {
    return { label: "IIT-JEE", className: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60" };
  }
  if (haystack.includes("intermediate") || haystack.includes("cec") || haystack.includes("mec")) {
    return { label: "Inter", className: "bg-primary-soft text-primary-soft-foreground border-primary/20" };
  }
  return null;
}

function toInputDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getPresetBounds(preset: DatePreset): { from: string; to: string } {
  const now = new Date();
  const today = toInputDate(now);

  if (preset === "today") {
    return { from: today, to: today };
  }
  if (preset === "last-week") {
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    return { from: toInputDate(start), to: today };
  }
  if (preset === "last-month") {
    const start = new Date(now);
    start.setMonth(now.getMonth() - 1);
    return { from: toInputDate(start), to: today };
  }
  if (preset === "last-6-months") {
    const start = new Date(now);
    start.setMonth(now.getMonth() - 6);
    return { from: toInputDate(start), to: today };
  }
  return { from: "", to: "" };
}

export function AdminLeadsManager() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LeadStatus>("ALL");
  const [wingFilter, setWingFilter] = useState<string>("ALL");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortKey>("recent");
  const [exporting, setExporting] = useState(false);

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

  const wingCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tag of WING_TAGS) {
      counts.set(
        tag.id,
        items.filter((lead) => matchesWingTag(lead, tag.id)).length,
      );
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromTime = fromDate ? new Date(`${fromDate}T00:00:00`).getTime() : null;
    const toTime = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : null;

    const list = items.filter((lead) => {
      if (statusFilter !== "ALL" && lead.status !== statusFilter) return false;
      if (wingFilter !== "ALL" && !matchesWingTag(lead, wingFilter)) {
        return false;
      }

      if (fromTime !== null || toTime !== null) {
        const leadTime = new Date(lead.lastEnquiredAt).getTime();
        if (!Number.isNaN(leadTime)) {
          if (fromTime !== null && leadTime < fromTime) return false;
          if (toTime !== null && leadTime > toTime) return false;
        }
      }

      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.mobile.includes(q) ||
        lead.additionalMobiles.some((num) => num.includes(q)) ||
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
  }, [items, search, statusFilter, wingFilter, fromDate, toDate, sortBy]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    statusFilter !== "ALL" ||
    wingFilter !== "ALL" ||
    datePreset !== "all" ||
    Boolean(fromDate) ||
    Boolean(toDate);

  function handlePresetClick(preset: DatePreset) {
    setDatePreset(preset);
    if (preset === "custom") return;
    const bounds = getPresetBounds(preset);
    setFromDate(bounds.from);
    setToDate(bounds.to);
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setWingFilter("ALL");
    setDatePreset("all");
    setFromDate("");
    setToDate("");
  }

  async function handleExportExcel() {
    if (filteredItems.length === 0) return;
    setFeedback(null);
    setExporting(true);
    try {
      const rangeLabel =
        datePreset === "custom" && (fromDate || toDate)
          ? `${fromDate || "start"}-to-${toDate || "today"}`
          : datePreset;
      await exportLeadsToExcel(filteredItems, rangeLabel);
      setFeedback({
        type: "success",
        text: `Downloaded Excel (.xlsx) with ${filteredItems.length} lead${filteredItems.length === 1 ? "" : "s"}.`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? `Excel download failed: ${err.message}`
            : "Could not generate Excel file.",
      });
    } finally {
      setExporting(false);
    }
  }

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
            Filter leads by date range, course, or status and export directly to
            Excel (`.xlsx`). Duplicate names merge additional mobile numbers
            automatically.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleExportExcel()}
            disabled={exporting || filteredItems.length === 0}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {exporting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="size-4" />
            )}
            <span>
              {exporting
                ? "Exporting…"
                : `Export Excel (${filteredItems.length})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              void leadsQuery.refetch();
              void statsQuery.refetch();
            }}
            disabled={leadsQuery.isFetching || statsQuery.isFetching}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-medium text-foreground transition hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw
              className={`size-4 ${leadsQuery.isFetching || statsQuery.isFetching ? "animate-spin" : ""
                }`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${feedback.type === "success"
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

      {/* Date Range & Filters Panel */}
      <div className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
        {/* Quick Date Presets */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <CalendarDays className="size-3.5 text-primary" />
              Date Range:
            </span>
            {DATE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset.id)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${datePreset === preset.id
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-surface text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              Showing <strong className="text-foreground">{filteredItems.length}</strong>{" "}
              of <strong className="text-foreground">{items.length}</strong> leads
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-semibold text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* From Date / To Date Inputs */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label
              htmlFor="lead-search"
              className="mb-1 block text-[11px] font-semibold text-muted-foreground uppercase"
            >
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="lead-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, mobile, course, source…"
                className="h-10 w-full rounded-xl border border-input bg-surface pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="lead-from-date"
              className="mb-1 block text-[11px] font-semibold text-muted-foreground uppercase"
            >
              From Date
            </label>
            <input
              id="lead-from-date"
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => {
                setFromDate(e.target.value);
                setDatePreset("custom");
              }}
              className="h-10 w-full rounded-xl border border-input bg-surface px-3 text-xs font-medium text-foreground outline-none focus:border-ring"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="lead-to-date"
              className="mb-1 block text-[11px] font-semibold text-muted-foreground uppercase"
            >
              To Date
            </label>
            <input
              id="lead-to-date"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => {
                setToDate(e.target.value);
                setDatePreset("custom");
              }}
              className="h-10 w-full rounded-xl border border-input bg-surface px-3 text-xs font-medium text-foreground outline-none focus:border-ring"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="lead-status-filter"
              className="mb-1 block text-[11px] font-semibold text-muted-foreground uppercase"
            >
              Status
            </label>
            <select
              id="lead-status-filter"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "ALL" | LeadStatus)
              }
              className="h-10 w-full rounded-xl border border-input bg-surface px-3 text-xs font-medium text-foreground outline-none focus:border-ring"
            >
              <option value="ALL">All status</option>
              {LEAD_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {LEAD_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="lead-sort"
              className="mb-1 block text-[11px] font-semibold text-muted-foreground uppercase"
            >
              Sort By
            </label>
            <select
              id="lead-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="h-10 w-full rounded-xl border border-input bg-surface px-3 text-xs font-medium text-foreground outline-none focus:border-ring"
            >
              <option value="recent">Most recent</option>
              <option value="repeats">Most repeated</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Wing / Stream Tag Filters */}
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase">
            Tags:
          </span>
          <button
            type="button"
            onClick={() => setWingFilter("ALL")}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${wingFilter === "ALL"
                ? "border-primary bg-primary text-primary-foreground shadow-xs"
                : "border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
          >
            All ({items.length})
          </button>
          {WING_TAGS.map((tag) => {
            const isSelected = wingFilter === tag.id;
            const count = wingCounts.get(tag.id) ?? 0;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => setWingFilter(isSelected ? "ALL" : tag.id)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${isSelected
                    ? `${tag.activeClass} shadow-xs`
                    : "border-border bg-surface text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
              >
                {tag.label} ({count})
              </button>
            );
          })}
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
              {items.length === 0
                ? "Leads submitted from the Enquiry popup appear here automatically."
                : "Try selecting another date range or clearing filters."}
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
                  const wingBadge = getLeadWingBadge(lead);
                  return (
                    <tr
                      key={lead.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-foreground">
                            {lead.name}
                          </p>
                          {wingBadge && (
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${wingBadge.className}`}
                            >
                              {wingBadge.label}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {lead.course ?? "Course not specified"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <a
                            href={`tel:+91${lead.mobile}`}
                            className="font-mono text-xs font-semibold text-primary hover:underline"
                          >
                            +91 {lead.mobile}
                          </a>
                          {lead.additionalMobiles.length > 0 && (
                            <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                              +{lead.additionalMobiles.length} alt number
                              {lead.additionalMobiles.length === 1 ? "" : "s"}
                            </span>
                          )}
                        </div>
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
                          <LeadContactDropdown lead={lead} />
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
              Remove{" "}
              <strong className="text-foreground">{deleteTarget.name}</strong>{" "}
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

function LeadContactDropdown({ lead }: { lead: EnquiryLead }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const numbers = useMemo(
    () => [
      { label: "Primary", number: lead.mobile },
      ...lead.additionalMobiles.map((num, idx) => ({
        label: `Alt ${idx + 1}`,
        number: num,
      })),
    ],
    [lead.mobile, lead.additionalMobiles],
  );

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (
        menuRef.current &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (numbers.length === 1) {
    return (
      <>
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
      </>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-foreground transition hover:border-primary/50 hover:bg-muted"
      >
        <PhoneCall className="size-3.5 text-primary" aria-hidden="true" />
        <span>Contact ({numbers.length})</span>
        <ChevronDown
          className={`size-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={`Contact numbers for ${lead.name}`}
          className="border-border bg-popover text-popover-foreground absolute right-0 z-40 mt-1.5 w-64 rounded-xl border p-2 text-left shadow-xl"
        >
          <p className="px-2 pb-1.5 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
            Choose number — Call or WhatsApp
          </p>
          <div className="space-y-1">
            {numbers.map((entry) => (
              <div
                key={entry.number}
                className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-2.5 py-2"
              >
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold text-muted-foreground uppercase">
                    {entry.label}
                  </span>
                  <span className="block truncate font-mono text-xs font-bold text-foreground">
                    +91 {entry.number}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <a
                    href={`tel:+91${entry.number}`}
                    onClick={() => setOpen(false)}
                    title={`Call +91 ${entry.number}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary transition hover:bg-primary hover:text-primary-foreground"
                  >
                    <PhoneCall className="size-3.5" />
                  </a>
                  <a
                    href={`https://wa.me/91${entry.number}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    title={`WhatsApp +91 ${entry.number}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 transition hover:bg-emerald-600 hover:text-white dark:text-emerald-400"
                  >
                    <MessageCircle className="size-3.5" />
                  </a>
                </div>
              </div>
            ))}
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
