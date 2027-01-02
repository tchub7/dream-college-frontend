"use client";

import Link from "next/link";
import {
  ArrowRight,
  FileUp,
  Files,
  PhoneIncoming,
  Repeat2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { useAdminOverview } from "@/features/admin/hooks/use-admin-queries";
import { AdminApiError } from "@/features/admin/lib/api-client";
import { useAdminLeadsStats } from "@/features/leads/hooks/use-leads-queries";
import { LeadsTrendChart } from "@/features/leads/components/LeadsTrendChart";

const metrics = [
  { key: "totalUsers", title: "Total users", detail: "All registered accounts", icon: Users },
  { key: "activeUsers", title: "Active users", detail: "Accounts with access", icon: UserCheck },
  { key: "newSignups7d", title: "New signups", detail: "In the last 7 days", icon: UserPlus },
  { key: "totalUploads", title: "Uploads", detail: "Files in the media library", icon: Files },
] as const;

function dateLabel(date: Date): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function DashboardPage() {
  const {
    data: overview,
    isPending: loading,
    error: queryError,
  } = useAdminOverview();
  const leadsStatsQuery = useAdminLeadsStats();
  const error = queryError
    ? queryError instanceof AdminApiError
      ? queryError.message
      : "Could not load the dashboard right now."
    : null;

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Workspace overview</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Good to see you.</h1>
          <p className="mt-2 text-sm text-muted-foreground">A live snapshot of accounts and media across Dream College.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/users?create=1" className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-medium hover:bg-muted">
            <UserPlus className="size-4" /> Create user
          </Link>
          <Link href="/admin/uploads" className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-3.5 text-sm font-medium text-primary-foreground hover:opacity-90">
            <FileUp className="size-4" /> Upload file
          </Link>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p className="font-medium">Dashboard data is unavailable</p>
          <p className="mt-1 opacity-85">{error}</p>
        </div>
      )}

      <section aria-label="Key statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.key} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.title}</p>
                  <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
                    {loading ? <span className="inline-block h-8 w-16 animate-pulse rounded-md bg-muted align-middle" aria-label="Loading" /> : (overview?.stats[metric.key] ?? "—").toLocaleString()}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/8 text-primary dark:bg-primary/15">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">{metric.detail}</p>
            </article>
          );
        })}
      </section>

      {/* Leads Graph & Repeat Summary */}
      <section aria-label="Enquiry leads analytics" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Enquiry Leads &amp; Trends
            </h2>
            <p className="text-xs text-muted-foreground">
              Live 14-day enquiry graph and repeat submission counter.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {leadsStatsQuery.data && leadsStatsQuery.data.repeatLeads > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:border-amber-700/70 dark:bg-amber-950/60 dark:text-amber-300">
                <Repeat2 className="size-3.5" />
                {leadsStatsQuery.data.repeatLeads} repeat lead
                {leadsStatsQuery.data.repeatLeads === 1 ? "" : "s"}
              </span>
            )}
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-primary hover:bg-muted"
            >
              <PhoneIncoming className="size-3.5" />
              Manage leads
            </Link>
          </div>
        </div>

        <LeadsTrendChart
          stats={leadsStatsQuery.data}
          isLoading={leadsStatsQuery.isPending}
          compact
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold">Latest registrations</h2>
            <p className="mt-1 text-xs text-muted-foreground">The most recent accounts added to the platform.</p>
          </div>
          <Link href="/admin/users" className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
            View all users <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="space-y-4 p-5" aria-label="Loading registrations">
            {[0, 1, 2, 3].map((row) => <div key={row} className="h-10 animate-pulse rounded-lg bg-muted" />)}
          </div>
        ) : overview?.latestRegistrations.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-muted/60 text-xs text-muted-foreground">
                <tr><th className="px-5 py-3 font-medium">User</th><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">Status</th><th className="px-5 py-3 text-right font-medium">Registered</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {overview.latestRegistrations.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/30">
                    <td className="px-5 py-3.5">
                      <p className="font-medium">{user.name || "Unnamed user"}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{user.email ?? user.mobile ?? "No contact details"}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">{user.role.replace("_", " ")}</td>
                    <td className="px-4 py-3.5">
                      <span className={user.isActive ? "rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300" : "rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground"}>
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs tabular-nums text-muted-foreground">{dateLabel(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground"><Users className="size-5" /></div>
            <p className="mt-3 text-sm font-medium">No registrations yet</p>
            <p className="mt-1 text-xs text-muted-foreground">New accounts will appear here when they join.</p>
          </div>
        )}
      </section>
    </div>
  );
}
