import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CAREER_TRACKS,
  type CareerTrackSlug,
} from "@/features/careers/data/careers-data";
import { CareerTrackView } from "@/features/careers/components/CareerTrackView";

interface PageProps {
  params: Promise<{ track: string }>;
}

const VALID_SLUGS: readonly CareerTrackSlug[] = [
  "army",
  "navy",
  "airforce",
  "neet-jee",
];

function isCareerSlug(value: string): value is CareerTrackSlug {
  return (VALID_SLUGS as readonly string[]).includes(value);
}

export function generateStaticParams(): Array<{ track: CareerTrackSlug }> {
  return VALID_SLUGS.map((track) => ({ track }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { track } = await params;
  if (!isCareerSlug(track)) {
    return { title: "Career Track | Dream College" };
  }
  const data = CAREER_TRACKS[track];
  return {
    title: `${data.navLabel} | Dream Defence Academy & Junior College`,
    description: data.description,
  };
}

function CareerTrackSkeleton() {
  return (
    <main
      className="mx-auto min-h-screen w-full max-w-6xl space-y-10 px-4 pt-36 pb-20 sm:px-6"
      aria-busy="true"
      aria-label="Loading career track"
    >
      <div className="flex flex-wrap justify-between gap-3">
        <Skeleton className="h-5 w-32 rounded-md" />
        <div className="flex gap-2">
          <Skeleton className="h-7 w-16 rounded-full" />
          <Skeleton className="h-7 w-16 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-7">
          <Skeleton className="h-7 w-56 rounded-full" />
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-6 w-3/4 rounded-lg" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
        </div>
      </div>
    </main>
  );
}

async function CareerTrackContent({ params }: PageProps) {
  const { track } = await params;
  if (!isCareerSlug(track)) {
    notFound();
  }
  return <CareerTrackView track={CAREER_TRACKS[track]} />;
}

export default function CareerTrackPage(props: PageProps) {
  return (
    <Suspense fallback={<CareerTrackSkeleton />}>
      <CareerTrackContent params={props.params} />
    </Suspense>
  );
}
