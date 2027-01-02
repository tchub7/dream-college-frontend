import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { GalleryClient } from "@/features/gallery/components/GalleryClient";

export const metadata: Metadata = {
  title: "Gallery | Dream Defence Academy",
  description:
    "Explore campus life, physical training, uniform wings, events, and achiever selections at Dream Defence Academy & Dream Junior College, Karimnagar.",
};

function GallerySkeleton() {
  return (
    <main
      className="min-h-screen bg-surface px-4 pt-28 pb-16 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading gallery"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Hero skeleton */}
        <Skeleton className="h-44 w-full rounded-2xl border border-border bg-card" />

        {/* Search & filter bar skeleton */}
        <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-7 w-16 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
          </div>
        </div>

        {/* Loading label */}
        <p className="text-center text-xs font-medium text-muted-foreground">
          Loading gallery…
        </p>

        {/* Photo cards skeleton */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-border bg-card"
            >
              <Skeleton className="aspect-4/3 w-full rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-4 w-3/4 rounded-md" />
                <Skeleton className="h-3 w-full rounded-md" />
                <Skeleton className="h-3 w-1/2 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<GallerySkeleton />}>
      <GalleryClient />
    </Suspense>
  );
}
