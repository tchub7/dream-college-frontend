"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, Repeat2, TrendingUp } from "lucide-react";
import {
  LEAD_SOURCE_LABELS,
  type LeadsStats,
} from "@/features/leads/lib/types";

interface LeadsTrendChartProps {
  stats: LeadsStats | undefined;
  isLoading: boolean;
  compact?: boolean;
}

export function LeadsTrendChart({
  stats,
  isLoading,
  compact = false,
}: LeadsTrendChartProps) {
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="h-5 w-44 animate-pulse rounded bg-muted" />
        <div className="mt-6 flex h-44 items-end gap-2">
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 animate-pulse rounded-t-md bg-muted"
              style={{ height: `${25 + ((i * 19) % 60)}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  const trend = stats?.dailyTrend ?? [];
  const maxVal = Math.max(
    1,
    ...trend.map((d) => Math.max(d.totalEnquiries, d.uniqueLeads)),
  );
  const activeDay = trend.find((d) => d.date === hoveredDate) ?? null;
  const maxSource = Math.max(1, ...(stats?.bySource.map((s) => s.enquiries) ?? [1]));

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* 14-Day Bar Graph */}
      <div
        className={`rounded-2xl border border-border bg-card p-5 ${
          compact ? "lg:col-span-8" : "lg:col-span-8"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="size-4 text-primary" />
              <h2 className="text-sm font-bold text-foreground">
                Leads &amp; Repeat Enquiries (Last 14 Days)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Hover any day to compare unique leads vs total enquiries (including duplicates).
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5 text-foreground">
              <span className="size-2.5 rounded-sm bg-primary" />
              Unique Leads
            </span>
            <span className="inline-flex items-center gap-1.5 text-foreground">
              <span className="size-2.5 rounded-sm bg-amber-500" />
              Total Enquiries
            </span>
          </div>
        </div>

        {/* Dynamic hover readout */}
        <div className="mt-3 flex min-h-7 items-center gap-4 rounded-xl bg-muted/50 px-3 py-1.5 text-xs">
          {activeDay ? (
            <>
              <span className="font-bold text-foreground">{activeDay.label}:</span>
              <span className="text-primary font-semibold">
                {activeDay.uniqueLeads} unique
              </span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                {activeDay.totalEnquiries} total enquiries
              </span>
              {activeDay.totalEnquiries > activeDay.uniqueLeads && (
                <span className="inline-flex items-center gap-1 font-semibold text-secondary">
                  <Repeat2 className="size-3.5" />+
                  {activeDay.totalEnquiries - activeDay.uniqueLeads} repeat
                </span>
              )}
            </>
          ) : (
            <span className="text-muted-foreground inline-flex items-center gap-1.5">
              <TrendingUp className="size-3.5 text-primary" />
              {stats?.totalEnquiries ?? 0} total enquiries across{" "}
              {stats?.totalLeads ?? 0} unique leads ({stats?.repeatLeads ?? 0}{" "}
              repeat)
            </span>
          )}
        </div>

        {/* Bars */}
        <div className="mt-5 flex h-44 items-end gap-1.5 sm:gap-2.5">
          {trend.map((day) => {
            const uniqueHeight = (day.uniqueLeads / maxVal) * 100;
            const totalHeight = (day.totalEnquiries / maxVal) * 100;
            const isHovered = hoveredDate === day.date;

            return (
              <div
                key={day.date}
                onMouseEnter={() => setHoveredDate(day.date)}
                onMouseLeave={() => setHoveredDate(null)}
                onFocus={() => setHoveredDate(day.date)}
                onBlur={() => setHoveredDate(null)}
                tabIndex={0}
                aria-label={`${day.label}: ${day.uniqueLeads} unique leads, ${day.totalEnquiries} total enquiries`}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 outline-none"
              >
                <div className="relative flex h-full w-full items-end justify-center gap-0.5 rounded-t-md bg-muted/25 px-0.5 pt-2 transition-colors group-hover:bg-muted/60">
                  <div
                    className={`w-1/2 max-w-3 rounded-t-sm bg-primary transition-all duration-300 ${
                      isHovered ? "opacity-100" : "opacity-85"
                    }`}
                    style={{
                      height: day.uniqueLeads > 0 ? `${Math.max(uniqueHeight, 6)}%` : "2px",
                    }}
                  />
                  <div
                    className={`w-1/2 max-w-3 rounded-t-sm bg-amber-500 transition-all duration-300 ${
                      isHovered ? "opacity-100" : "opacity-85"
                    }`}
                    style={{
                      height: day.totalEnquiries > 0 ? `${Math.max(totalHeight, 6)}%` : "2px",
                    }}
                  />
                </div>
                <span className="truncate text-[9px] font-medium text-muted-foreground sm:text-[10px]">
                  {day.label.split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sources Breakdown */}
      <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 lg:col-span-4">
        <div>
          <h3 className="text-sm font-bold text-foreground">Top Lead Sources</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Where enquiries are coming from (with repeats).
          </p>

          <div className="mt-4 space-y-3.5">
            {stats && stats.bySource.length > 0 ? (
              stats.bySource.slice(0, 6).map((src) => {
                const widthPct = (src.enquiries / maxSource) * 100;
                const extra = src.enquiries - src.count;
                return (
                  <div key={src.source} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-semibold text-foreground">
                        {LEAD_SOURCE_LABELS[src.source] ?? src.source}
                      </span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">
                        <strong className="text-foreground">{src.count}</strong>
                        {extra > 0 && (
                          <span className="ml-1 font-semibold text-amber-600 dark:text-amber-400">
                            +{extra}
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${Math.max(widthPct, 5)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No enquiries recorded yet.
              </p>
            )}
          </div>
        </div>

        {compact && (
          <Link
            href="/admin/leads"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            Open full leads manager <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
