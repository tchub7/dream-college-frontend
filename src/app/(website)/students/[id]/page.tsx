import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock3, Home, Sparkles } from "lucide-react";
import studentsData from "../../../../../data/Defence_Academy_1000_Student_Objects.json";
import type { studentDataType } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Student Profile | Dream Defence Academy",
  description:
    "Dream Defence Academy achiever profile — full details will be updated soon.",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

const allStudents = studentsData as studentDataType[];

function StudentProfileSkeleton() {
  return (
    <main
      className="bg-surface flex min-h-screen items-center justify-center px-4 pt-32 pb-20"
      aria-busy="true"
      aria-label="Loading student profile"
    >
      <div className="border-border bg-card w-full max-w-xl space-y-5 rounded-3xl border p-8 text-center">
        <Skeleton className="mx-auto size-24 rounded-full" />
        <Skeleton className="mx-auto h-7 w-48 rounded-lg" />
        <Skeleton className="mx-auto h-4 w-72 rounded-md" />
        <Skeleton className="mx-auto h-11 w-40 rounded-xl" />
      </div>
    </main>
  );
}

async function StudentProfileContent({ params }: PageProps) {
  const { id } = await params;
  const student = allStudents.find((entry) => entry.id === id);

  return (
    <main className="bg-surface text-foreground relative isolate flex min-h-screen w-full items-center justify-center overflow-x-clip px-4 pt-32 pb-20 sm:px-6">
      <div
        aria-hidden="true"
        className="academic-grid pointer-events-none absolute inset-0 z-0 opacity-25 md:opacity-45"
      />

      <div className="relative z-10 w-full max-w-xl space-y-5">
        <Link
          href="/"
          className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to Home
        </Link>

        <section className="border-border bg-card overflow-hidden rounded-3xl border p-7 text-center shadow-lg sm:p-10">
          <div className="bg-primary-soft text-primary border-primary/20 mx-auto inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold tracking-wider uppercase">
            <Sparkles className="size-3.5" aria-hidden="true" />
            <span>Profile Coming Soon</span>
          </div>

          <div className="mt-6 flex justify-center">
            <Avatar className="border-primary/30 size-24 border-4 shadow-md">
              {student?.avatarUrl && (
                <AvatarImage
                  src={student.avatarUrl}
                  alt={student.fullName}
                  className="object-cover"
                />
              )}
              <AvatarFallback className="bg-primary-soft text-primary text-2xl font-bold">
                {student?.fullName?.charAt(0) ?? "D"}
              </AvatarFallback>
            </Avatar>
          </div>

          <h1 className="text-foreground mt-5 text-2xl font-black tracking-tight sm:text-3xl">
            {student?.fullName ?? "Student Profile"}
          </h1>

          <div className="bg-accent-soft text-accent-soft-foreground border-accent-border mx-auto mt-4 inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold sm:text-sm">
            <Clock3 className="size-4 shrink-0" aria-hidden="true" />
            <span>Will update soon</span>
          </div>

          <p className="text-muted-foreground mx-auto mt-4 max-w-md text-sm leading-relaxed">
            This student profile is currently being verified and will be updated
            soon with achievement details and selection highlights.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-bold shadow-sm transition-all active:scale-[0.98]"
            >
              <Home className="size-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
            <Link
              href="/gallery"
              className="border-border bg-surface text-foreground hover:bg-muted inline-flex h-11 items-center rounded-xl border px-5 text-sm font-semibold transition-colors"
            >
              Explore Gallery
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function StudentProfilePage(props: PageProps) {
  return (
    <Suspense fallback={<StudentProfileSkeleton />}>
      <StudentProfileContent params={props.params} />
    </Suspense>
  );
}
