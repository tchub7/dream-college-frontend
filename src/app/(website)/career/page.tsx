import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Award } from "lucide-react";
import {
  ADMISSION_STEPS,
  CAREER_TRACK_LIST,
} from "@/features/careers/data/careers-data";
import { AdmissionForm } from "@/features/careers/components/AdmissionForm";

export const metadata: Metadata = {
  title: "Career Tracks | Dream Defence Academy & Junior College",
  description:
    "Explore structured pathways across Indian Army, Indian Navy, Indian Air Force, NEET, IIT-JEE, and TG-EAPCET at Dream College, Karimnagar.",
};

export default function CareerOverviewPage() {
  return (
    <div className="relative isolate min-h-screen w-full overflow-x-clip">
      <div
        aria-hidden="true"
        className="academic-grid pointer-events-none absolute inset-0 z-0 opacity-25 md:opacity-45"
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl space-y-16 px-4 pt-36 pb-20 sm:px-6 lg:pb-24">
        <div className="-mb-10">
          <Link
            href="/"
            className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to Home
          </Link>
        </div>

        <section className="max-w-3xl space-y-4">
          <div className="border-hero-badge-border bg-hero-badge text-hero-badge-foreground inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase">
            <Award className="text-brand-gold size-4" aria-hidden="true" />
            <span>2,000+ Selections · Est. 2006</span>
          </div>
          <h1 className="text-hero-title text-3xl font-black tracking-tight sm:text-5xl">
            Choose Your Career Track
          </h1>
          <p className="text-hero-description text-base leading-relaxed sm:text-lg">
            Integrated Intermediate, Degree+ coaching, Defence written &amp; SSB
            preparation, and top competitive entrance tracks under one
            disciplined residential ecosystem in Karimnagar.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          {CAREER_TRACK_LIST.map((track) => (
            <Link
              key={track.slug}
              href={`/career/${track.slug}`}
              className="border-border bg-card hover:border-primary/40 group flex flex-col overflow-hidden rounded-3xl border shadow-xs transition-all hover:shadow-md"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden">
                <Image
                  src={track.heroImage}
                  alt={track.heroImageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                <div className="space-y-2">
                  <span
                    className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold ${track.accentClass.softBg}`}
                  >
                    {track.badge}
                  </span>
                  <h2 className="text-foreground text-xl font-bold tracking-tight">
                    {track.navLabel}
                  </h2>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {track.description}
                  </p>
                </div>
                <span className="text-primary inline-flex items-center gap-1.5 text-sm font-semibold">
                  Explore {track.shortTitle} Pathway
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </section>

        <section className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-secondary font-mono text-xs font-semibold tracking-widest uppercase">
              D-SAT &amp; Admissions
            </p>
            <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              5-Step Joining Process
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

        <AdmissionForm defaultTrack="Indian Army" />
      </main>
    </div>
  );
}
