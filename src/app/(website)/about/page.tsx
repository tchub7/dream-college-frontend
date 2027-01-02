import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Compass,
  Mail,
  MapPin,
  PhoneCall,
  Quote,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { AnimatedQuickStats } from "@/features/about/components/AnimatedQuickStats";
import {
  CAMPUSES,
  CORE_VALUES,
  INSTITUTION_INFO,
  LEGACY_MILESTONES,
  MONITORING_FEATURES,
} from "@/features/careers/data/careers-data";

export const metadata: Metadata = {
  title: "About Us | Dream Defence Academy & Dream Junior College",
  description:
    "20 years of excellence in Karimnagar, Telangana (Est. 2006) — 2,000+ selections across Defence, Merchant Navy, Civil Services, IIT-JEE, NEET, and TG-EAPCET.",
};

export default function AboutPage() {
  return (
    <div className="relative isolate min-h-screen w-full overflow-x-clip">
      <div
        aria-hidden="true"
        className="academic-grid pointer-events-none absolute inset-0 z-0 opacity-30 md:opacity-50"
      />

      <main className="relative z-10 mx-auto w-full max-w-6xl space-y-16 px-4 pt-36 pb-20 sm:px-6 lg:space-y-20 lg:pb-24">
        {/* 1. Hero Banner */}
        <div className="-mb-10">
          <Link
            href="/"
            className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to Home
          </Link>
        </div>

        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="border-hero-badge-border bg-hero-badge text-hero-badge-foreground inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase">
              <Award className="text-brand-gold size-4" aria-hidden="true" />
              <span>Est. 2006 · 20 Years of Excellence</span>
            </div>

            <h1 className="text-hero-title text-3xl font-black tracking-tight sm:text-5xl">
              {INSTITUTION_INFO.name}
            </h1>

            <p className="text-hero-description max-w-2xl text-base leading-relaxed sm:text-lg">
              Founded in Karimnagar during the Telangana movement, we shape
              disciplined, knowledgeable youth into Engineers (IIT-JEE), Doctors
              (NEET), Defence Officers (NDA/NA, Army, Navy, Air Force), and
              responsible citizens through safe residential integrated education.
            </p>

            <AnimatedQuickStats />
          </div>

          <div className="lg:col-span-5">
            <div className="border-border bg-card relative overflow-hidden rounded-3xl border shadow-lg">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/dda-images/dream-campus.png"
                  alt="Dream Defence Academy Campus in Karimnagar"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              <div className="border-border bg-surface-raised border-t p-4">
                <p className="text-foreground text-sm font-bold">
                  4-Acre Defence &amp; Integrated Campuses
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  Vavilalapally · Nagunoor · Rekurthi — Karimnagar, Telangana
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 20-Year Legacy Milestones */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-primary font-mono text-xs font-semibold tracking-widest uppercase">
              2006 – 2026 Journey
            </p>
            <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              20-Year Legacy of Selections
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {LEGACY_MILESTONES.map((item) => (
              <article
                key={item.period}
                className="border-border bg-card flex flex-col justify-between rounded-2xl border p-6 shadow-xs"
              >
                <div className="space-y-3">
                  <span className="bg-accent-soft text-accent-soft-foreground border-accent-border inline-flex rounded-full border px-3 py-1 font-mono text-xs font-semibold">
                    {item.period}
                  </span>
                  <p className="text-secondary text-4xl font-black tracking-tight">
                    {item.count}
                  </p>
                  <h3 className="text-foreground text-lg font-bold">
                    {item.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3. Chairman's Message */}
        <section className="bg-achievement text-achievement-foreground rounded-3xl p-6 shadow-md sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-8">
              <div className="text-achievement-highlight inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-widest uppercase">
                <Quote className="size-4" aria-hidden="true" />
                <span>Chairman&apos;s Message</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Building Character, Discipline &amp; Careers Since 2006
              </h2>
              <p className="text-sm leading-7 text-slate-200 sm:text-base">
                Started in Karimnagar during the Telangana movement with a clear
                promise — to give every aspiring student from rural and urban
                backgrounds structured academic excellence and disciplined defence
                training. From 187 government selections in our first three
                years (2006–07 to 2009–10) to 600+ in the early years and over
                2,000 selections across Defence, Merchant Navy, and Civil
                Services through 2025–26, every milestone reflects student
                determination and parent trust.
              </p>
              <div className="border-t border-white/15 pt-4">
                <p className="text-achievement-highlight text-base font-bold">
                  {INSTITUTION_INFO.chairman}
                </p>
                <p className="text-xs text-slate-300">
                  Chairman &amp; Founder, {INSTITUTION_INFO.name}
                </p>
              </div>
            </div>

            <div className="border-white/15 bg-white/5 rounded-2xl border p-5 lg:col-span-4">
              <p className="text-achievement-highlight font-mono text-xs font-semibold tracking-widest uppercase">
                Integrated Streams
              </p>
              <ul className="mt-3 space-y-2 text-sm text-slate-100">
                {[
                  "Intermediate: MPC, BiPC, CEC, MEC",
                  "IIT-JEE (Main & Advanced) & TG-EAPCET",
                  "NEET UG (MBBS, BDS, BAMS, BHMS, B.V.Sc)",
                  "NDA/NA, Army TES, Navy SSR/MR, Air Force",
                  "Agniveer, Coast Guard, CDS & AFCAT",
                  "Degree + Continuous Coaching",
                ].map((stream) => (
                  <li key={stream} className="flex items-start gap-2">
                    <CheckCircle2
                      className="text-brand-gold mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{stream}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 4. Vision, Mission & Core Values */}
        <section className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <article className="border-border bg-card space-y-3 rounded-2xl border p-6 shadow-xs sm:p-8">
              <div className="bg-primary-soft text-primary inline-flex size-11 items-center justify-center rounded-xl">
                <Compass className="size-5" aria-hidden="true" />
              </div>
              <h2 className="text-foreground text-2xl font-bold tracking-tight">
                Our Vision
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                To shape disciplined, knowledgeable youth into Engineers
                (IIT-JEE), Doctors (NEET), Defence Officers (NDA/NA, Army, Navy,
                Air Force), and responsible citizens ready to serve India with
                excellence.
              </p>
            </article>

            <article className="border-border bg-card space-y-3 rounded-2xl border p-6 shadow-xs sm:p-8">
              <div className="bg-secondary-soft text-secondary-soft-foreground inline-flex size-11 items-center justify-center rounded-xl">
                <Target className="size-5" aria-hidden="true" />
              </div>
              <h2 className="text-foreground text-2xl font-bold tracking-tight">
                Our Mission
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                To deliver safe residential integrated education combining
                Intermediate boards (MPC/BiPC/CEC/MEC), competitive entrance
                coaching, Ex-Army physical training, and continuous Degree+
                mentorship under one disciplined roof.
              </p>
            </article>
          </div>

          <div className="space-y-4">
            <h3 className="text-foreground text-xl font-bold tracking-tight">
              Our Core Values
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {CORE_VALUES.map((value, idx) => (
                <article
                  key={value.title}
                  className="border-border bg-card hover:border-primary/40 space-y-2 rounded-2xl border p-5 transition-colors"
                >
                  <span className="text-primary font-mono text-xs font-bold">
                    0{idx + 1}
                  </span>
                  <h4 className="text-foreground text-sm font-bold">
                    {value.title}
                  </h4>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {value.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Three Residential Campuses */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-primary font-mono text-xs font-semibold tracking-widest uppercase">
              Infrastructure · Karimnagar
            </p>
            <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              3 Residential Campuses &amp; Facilities
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {CAMPUSES.map((campus) => (
              <article
                key={campus.id}
                className="border-border bg-card flex flex-col justify-between rounded-2xl border p-6 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="bg-info-soft text-info-soft-foreground border-info-border inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold">
                    <Building2 className="size-3.5" aria-hidden="true" />
                    <span>{campus.role}</span>
                  </div>
                  <h3 className="text-foreground text-lg font-bold">
                    {campus.name}
                  </h3>
                  <p className="text-muted-foreground flex items-start gap-1.5 text-xs leading-5">
                    <MapPin
                      className="text-primary mt-0.5 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{campus.address}</span>
                  </p>
                  <ul className="border-border space-y-2 border-t pt-3 text-xs leading-5">
                    {campus.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2
                          className="text-primary mt-0.5 size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-foreground/90">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 6. Student Monitoring & Parent Communication */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-primary font-mono text-xs font-semibold tracking-widest uppercase">
              Accountability &amp; Safety
            </p>
            <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
              Student Monitoring &amp; Parent Communication
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MONITORING_FEATURES.map((item) => (
              <article
                key={item.title}
                className="border-border bg-surface-subtle space-y-2.5 rounded-2xl border p-5"
              >
                <div className="bg-card text-primary border-border inline-flex size-9 items-center justify-center rounded-xl border">
                  {item.title.includes("Parent") ? (
                    <Users className="size-4" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  )}
                </div>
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

        {/* 7. Admissions CTA */}
        <section className="border-border bg-card rounded-3xl border p-6 shadow-sm sm:p-10">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 lg:col-span-7">
              <p className="text-secondary font-mono text-xs font-semibold tracking-widest uppercase">
                Admissions Open · D-SAT Scholarship up to 50%
              </p>
              <h2 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
                Begin Your Journey with Dream College
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                Explore our Defence and NEET / IIT-JEE career tracks or speak
                directly with our Karimnagar admissions office.
              </p>
              <div className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm">
                <a
                  href={`tel:${INSTITUTION_INFO.phones[0].replace(/\s+/g, "")}`}
                  className="hover:text-primary inline-flex items-center gap-1.5 font-medium"
                >
                  <PhoneCall className="text-primary size-4" aria-hidden="true" />
                  {INSTITUTION_INFO.phones[0]} / {INSTITUTION_INFO.phones[1]}
                </a>
                <a
                  href={`mailto:${INSTITUTION_INFO.email}`}
                  className="hover:text-primary inline-flex items-center gap-1.5 font-medium"
                >
                  <Mail className="text-primary size-4" aria-hidden="true" />
                  {INSTITUTION_INFO.email}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Link
                href="/career"
                className="bg-cta-enroll text-cta-enroll-foreground hover:bg-cta-enroll-hover inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold shadow-sm transition-colors"
              >
                <span>Explore Career Tracks</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="border-border bg-surface text-foreground hover:bg-muted inline-flex h-11 items-center justify-center rounded-xl border px-6 text-sm font-semibold transition-colors"
              >
                Contact Admissions
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
