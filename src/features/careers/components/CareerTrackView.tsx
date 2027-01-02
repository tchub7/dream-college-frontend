import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  CheckCircle2,
  Compass,
  ShieldCheck,
} from "lucide-react";
import {
  ADMISSION_STEPS,
  CAREER_TRACK_LIST,
  type CareerTrackData,
} from "@/features/careers/data/careers-data";
import { AdmissionForm } from "@/features/careers/components/AdmissionForm";

interface CareerTrackViewProps {
  track: CareerTrackData;
}

export function CareerTrackView({ track }: CareerTrackViewProps) {
  return (
    <div className="relative isolate min-h-screen w-full overflow-x-clip">
      <div
        aria-hidden="true"
        className="academic-grid pointer-events-none absolute inset-0 z-0 opacity-25 md:opacity-45"
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl space-y-14 px-4 pt-36 pb-20 sm:px-6 lg:space-y-18 lg:pb-24">
        {/* Breadcrumb / Back */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/career"
            className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All Career Tracks
          </Link>

          <div className="flex flex-wrap gap-1.5">
            {CAREER_TRACK_LIST.map((item) => {
              const isCurrent = item.slug === track.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/career/${item.slug}`}
                  className={[
                    "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                    isCurrent
                      ? `${item.accentClass.bg} border-transparent`
                      : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40",
                  ].join(" ")}
                >
                  {item.shortTitle}
                </Link>
              );
            })}
          </div>
        </div>

        {/* 1. Track Hero */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase ${track.accentClass.softBg}`}
            >
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              <span>{track.badge}</span>
            </span>

            <h1 className="text-hero-title text-3xl font-black tracking-tight sm:text-5xl">
              {track.title}
            </h1>

            <p className={`text-base font-semibold sm:text-lg ${track.accentClass.text}`}>
              {track.subtitle}
            </p>

            <p className="text-hero-description max-w-2xl text-sm leading-relaxed sm:text-base">
              {track.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#admission-form"
                className="bg-cta-enroll text-cta-enroll-foreground hover:bg-cta-enroll-hover inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-sm transition-colors"
              >
                <span>Apply for {track.shortTitle}</span>
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
              <Link
                href="/about"
                className="border-border bg-card text-foreground hover:bg-muted inline-flex h-11 items-center rounded-xl border px-5 text-sm font-semibold transition-colors"
              >
                About Our Campuses
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border-border bg-card overflow-hidden rounded-3xl border shadow-lg">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={track.heroImage}
                  alt={track.heroImageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="border-border bg-surface-raised space-y-3 border-t p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-foreground text-xs font-bold tracking-wider uppercase">
                    Eligibility &amp; Selection Snapshot
                  </p>
                  <a
                    href="#eligibility-overview"
                    className="text-primary hover:underline text-[11px] font-semibold"
                  >
                    Full table ↓
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {track.stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="border-border bg-card rounded-xl border px-3 py-2.5"
                    >
                      <p className="text-muted-foreground text-[10px] font-semibold tracking-wide uppercase">
                        {stat.label}
                      </p>
                      <p className="text-foreground mt-0.5 text-sm font-extrabold tracking-tight">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                {track.pathways[0] && (
                  <div className="border-border bg-card/80 rounded-xl border px-3.5 py-3 text-xs">
                    <div className="flex items-start gap-2">
                      <CheckCircle2
                        className="text-primary mt-0.5 size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <p className="text-muted-foreground leading-snug">
                        <strong className="text-foreground font-semibold">
                          Eligibility:
                        </strong>{" "}
                        {track.pathways[0].qualification}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Eligibility & Entry Pathways */}
        <section id="eligibility-overview" className="scroll-mt-28 space-y-5">
          <div className="space-y-1.5">
            <p className="text-primary font-mono text-xs font-semibold tracking-widest uppercase">
              Entry Pathways
            </p>
            <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              Eligibility &amp; Selection Overview
            </h2>
          </div>

          {/* Desktop Table */}
          <div className="border-border bg-card hidden overflow-hidden rounded-2xl border shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-surface-subtle text-muted-foreground text-xs uppercase">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Entry / Exam</th>
                    <th className="px-4 py-3.5 font-semibold">Qualification</th>
                    <th className="px-4 py-3.5 font-semibold">Age Limit</th>
                    <th className="px-4 py-3.5 font-semibold">Selection Process</th>
                    <th className="px-5 py-3.5 font-semibold">Key Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {track.pathways.map((row) => (
                    <tr key={row.entry} className="hover:bg-muted/40">
                      <td className="text-foreground px-5 py-4 font-semibold">
                        {row.entry}
                      </td>
                      <td className="text-foreground/90 px-4 py-4">
                        {row.qualification}
                      </td>
                      <td className="text-muted-foreground px-4 py-4 whitespace-nowrap font-mono text-xs">
                        {row.ageLimit}
                      </td>
                      <td className="text-foreground/90 px-4 py-4">
                        {row.selectionProcess}
                      </td>
                      <td className="text-muted-foreground px-5 py-4 text-xs leading-5">
                        {row.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="grid gap-4 md:hidden">
            {track.pathways.map((row) => (
              <article
                key={row.entry}
                className="border-border bg-card space-y-2.5 rounded-2xl border p-5 shadow-xs"
              >
                <h3 className="text-foreground text-base font-bold">
                  {row.entry}
                </h3>
                <dl className="space-y-1.5 text-xs">
                  <div>
                    <dt className="text-muted-foreground font-semibold">Qualification</dt>
                    <dd className="text-foreground mt-0.5">{row.qualification}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground font-semibold">Age Limit</dt>
                    <dd className="text-foreground mt-0.5 font-mono">{row.ageLimit}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground font-semibold">Selection Process</dt>
                    <dd className="text-foreground mt-0.5">{row.selectionProcess}</dd>
                  </div>
                </dl>
                <p className="text-muted-foreground border-border border-t pt-2.5 text-xs">
                  {row.notes}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 3. Roadmap / SSB Flow / Timetable */}
        <section className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-primary font-mono text-xs font-semibold tracking-widest uppercase">
              Preparation Structure
            </p>
            <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              {track.roadmapHeading}
            </h2>
            <p className="text-muted-foreground max-w-2xl text-sm">
              {track.roadmapSubtitle}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {track.roadmap.map((step) => (
              <article
                key={step.phase}
                className="border-border bg-card space-y-2.5 rounded-2xl border p-5 shadow-xs"
              >
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold ${track.accentClass.softBg}`}
                >
                  <Compass className="size-3" aria-hidden="true" />
                  {step.phase}
                </span>
                <h3 className="text-foreground text-base font-bold">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {step.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 4. Training Highlights */}
        <section className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-primary font-mono text-xs font-semibold tracking-widest uppercase">
              Why Train Here
            </p>
            <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              {track.highlightsHeading}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {track.highlights.map((item) => (
              <article
                key={item.title}
                className="border-border bg-surface-subtle flex items-start gap-3.5 rounded-2xl border p-5"
              >
                <span className="bg-card border-border text-primary flex size-9 shrink-0 items-center justify-center rounded-xl border">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h3 className="text-foreground text-sm font-bold">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5. 5-Step Admission & D-SAT Process */}
        <section className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-secondary font-mono text-xs font-semibold tracking-widest uppercase">
              How to Join
            </p>
            <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              5-Step Admission &amp; D-SAT Process
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {ADMISSION_STEPS.map((item) => (
              <article
                key={item.step}
                className="border-border bg-card space-y-2 rounded-2xl border p-4"
              >
                <span className="text-primary font-mono text-xs font-bold">
                  STEP {item.step}
                </span>
                <h3 className="text-foreground text-sm font-bold">
                  {item.title}
                </h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 6. Reusable Admission Form (pre-selected track) */}
        <AdmissionForm defaultTrack={track.defaultFormTrack} />
      </main>
    </div>
  );
}
