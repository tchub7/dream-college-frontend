"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Award, Building2, Calendar, Trophy, type LucideIcon } from "lucide-react";

type StatConfig = {
  id: string;
  label: string;
  target: number;
  start?: number;
  suffix?: string;
  useComma?: boolean;
  durationMs: number;
  icon: LucideIcon;
};

const QUICK_STATS: readonly StatConfig[] = [
  {
    id: "established",
    label: "Established",
    target: 2006,
    start: 1986,
    useComma: false,
    durationMs: 1200,
    icon: Calendar,
  },
  {
    id: "legacy",
    label: "Legacy",
    target: 20,
    suffix: " Years",
    durationMs: 1100,
    icon: Award,
  },
  {
    id: "selections",
    label: "Selections",
    target: 2000,
    suffix: "+",
    useComma: true,
    durationMs: 1500,
    icon: Trophy,
  },
  {
    id: "campuses",
    label: "Residential Campuses",
    target: 3,
    durationMs: 900,
    icon: Building2,
  },
];

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function formatValue(
  value: number,
  useComma: boolean | undefined,
  suffix: string | undefined,
): string {
  const rounded = Math.round(value);
  const formatted = useComma ? rounded.toLocaleString("en-IN") : String(rounded);
  return suffix ? `${formatted}${suffix}` : formatted;
}

function StatCard({
  stat,
  inView,
  replayToken,
  onReplay,
}: {
  stat: StatConfig;
  inView: boolean;
  replayToken: number;
  onReplay: () => void;
}) {
  const Icon = stat.icon;
  const startVal = stat.start ?? 0;
  const [displayValue, setDisplayValue] = useState(startVal);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!inView) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const begin = performance.now();

    const step = (now: number) => {
      if (prefersReduced) {
        setDisplayValue(stat.target);
        setCompleted(true);
        return;
      }

      const elapsed = now - begin;
      const progress = Math.min(elapsed / stat.durationMs, 1);
      const eased = easeOutCubic(progress);
      const next = startVal + (stat.target - startVal) * eased;

      setDisplayValue(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setCompleted(true);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [inView, replayToken, startVal, stat.durationMs, stat.target]);

  return (
    <button
      type="button"
      onClick={onReplay}
      title={`Click to replay ${stat.label} counter`}
      className="group border-border bg-card hover:border-primary/60 focus-visible:ring-ring flex flex-col items-start rounded-2xl border p-4 text-left shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md focus-visible:ring-2 focus-visible:outline-none active:scale-[0.98]"
    >
      <div className="bg-primary-soft text-primary group-hover:bg-primary group-hover:text-primary-foreground mb-3 inline-flex size-8 items-center justify-center rounded-xl transition-colors duration-300">
        <Icon className="size-4" aria-hidden="true" />
      </div>

      <p
        className={`text-primary font-black tracking-tight tabular-nums whitespace-nowrap transition-transform duration-300 ${
          stat.suffix === " Years" ? "text-xl sm:text-[1.35rem]" : "text-2xl"
        } ${completed ? "scale-100" : "scale-[1.02]"}`}
      >
        {formatValue(displayValue, stat.useComma, stat.suffix)}
      </p>

      <p className="text-muted-foreground mt-1 text-xs leading-snug font-medium">
        {stat.label}
      </p>
    </button>
  );
}

export function AnimatedQuickStats() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [replayTokens, setReplayTokens] = useState<Record<string, number>>({});

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const isIntersecting = entries.some((entry) => entry.isIntersecting);
        if (isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleReplay = useCallback((id: string) => {
    setInView(true);
    setReplayTokens((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }, []);

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4"
      aria-label="Institution highlights"
    >
      {QUICK_STATS.map((stat) => (
        <StatCard
          key={stat.id}
          stat={stat}
          inView={inView}
          replayToken={replayTokens[stat.id] ?? 0}
          onReplay={() => handleReplay(stat.id)}
        />
      ))}
    </div>
  );
}
