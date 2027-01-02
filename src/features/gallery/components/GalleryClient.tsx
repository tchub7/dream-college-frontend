"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Images,
  Maximize2,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicGallery } from "@/features/gallery/hooks/use-gallery-queries";
import {
  GALLERY_CATEGORIES,
  GALLERY_CATEGORY_LABELS,
  PREVIEW_GALLERY_ITEMS,
  isSafeImageUrl,
  type GalleryCategory,
  type GalleryItem,
} from "@/features/gallery/lib/types";

export function GalleryClient() {
  const { data: liveItems, isPending } = usePublicGallery();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "ALL" | GalleryCategory
  >("ALL");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const isPreviewMode = !liveItems || liveItems.length === 0;
  const sourceItems: readonly GalleryItem[] = useMemo(
    () => (isPreviewMode ? PREVIEW_GALLERY_ITEMS : liveItems),
    [isPreviewMode, liveItems],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<GalleryCategory, number>();
    for (const item of sourceItems) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, [sourceItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sourceItems.filter((item) => {
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.caption?.toLowerCase().includes(q) ?? false) ||
        (item.eventDate?.toLowerCase().includes(q) ?? false) ||
        GALLERY_CATEGORY_LABELS[item.category].toLowerCase().includes(q)
      );
    });
  }, [sourceItems, search, selectedCategory]);

  const featuredItems = useMemo(
    () =>
      selectedCategory === "ALL" && !search.trim()
        ? filteredItems.filter((item) => item.isFeatured).slice(0, 2)
        : [],
    [filteredItems, selectedCategory, search],
  );

  const gridItems = useMemo(() => {
    if (featuredItems.length === 0) return filteredItems;
    const featuredIds = new Set(featuredItems.map((i) => i.id));
    return filteredItems.filter((item) => !featuredIds.has(item.id));
  }, [filteredItems, featuredItems]);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null || filteredItems.length === 0
            ? null
            : (prev + 1) % filteredItems.length,
        );
      } else if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null || filteredItems.length === 0
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length,
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  function openLightboxFor(itemId: string) {
    const idx = filteredItems.findIndex((entry) => entry.id === itemId);
    if (idx !== -1) setLightboxIndex(idx);
  }

  return (
    <main className="min-h-screen bg-surface px-4 pt-28 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Hero Header */}
        <section className="overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-brand-navy-deep via-brand-navy to-brand-navy-mid px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-slate-300 transition hover:text-white"
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Link>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold/15 px-3 py-1 text-xs font-semibold text-brand-gold">
                <Images className="size-3.5" />
                Campus, Training & Selections
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
                Photo Gallery
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
                Explore moments from Dream Defence Academy & Junior College —
                our Karimnagar campuses, daily ground training, uniform wings,
                events, and achiever celebrations.
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-xs">
              <p className="text-2xl font-bold text-brand-gold">
                {sourceItems.length}
              </p>
              <p className="text-[11px] font-medium text-slate-200">
                {isPreviewMode ? "Preview Photos" : "Gallery Photos"}
              </p>
            </div>
          </div>
        </section>

        {/* Honest Preview Notice (auto-disappears once admin uploads first photo) */}
        {!isPending && isPreviewMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-info-border bg-info-soft px-4 py-3 text-xs text-info-soft-foreground">
            <span className="inline-flex items-center gap-2 font-medium">
              <Sparkles className="size-4 shrink-0" />
              Showing starter academy showcase photos. Once new photos are uploaded from Admin → Gallery, they appear here automatically.
            </span>
          </div>
        )}

        {/* Search & Category Filter */}
        <section className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search campus photos, training, Army, Navy, Air Force, events…"
              className="w-full rounded-xl border border-input bg-surface py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground transition outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === "ALL"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              All ({sourceItems.length})
            </button>
            {GALLERY_CATEGORIES.map((category) => {
              const count = categoryCounts.get(category) ?? 0;
              if (count === 0) return null;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === category
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {GALLERY_CATEGORY_LABELS[category]} ({count})
                </button>
              );
            })}
          </div>
        </section>

        {/* Loading State */}
        {isPending ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading gallery">
            <p className="text-center text-xs font-medium text-muted-foreground">
              Loading gallery…
            </p>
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
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center">
            <Images className="mx-auto size-10 text-muted-foreground/60" />
            <h2 className="mt-3 text-base font-bold text-foreground">
              No matching photos found
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try clearing your search or picking another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("ALL");
              }}
              className="mt-5 inline-flex h-9 items-center rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              Show all photos
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Featured Highlight Pair */}
            {featuredItems.length > 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                {featuredItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openLightboxFor(item.id)}
                    className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition hover:border-accent-border hover:shadow-lg"
                  >
                    {isSafeImageUrl(item.imageUrl) && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.altText ?? item.title}
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                    <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold px-2.5 py-1 text-[11px] font-bold text-brand-navy-deep shadow-xs">
                        <Star className="size-3 fill-current" />
                        Featured
                      </span>
                      <span className="rounded-full bg-slate-950/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                        {GALLERY_CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                    <span className="absolute top-3.5 right-3.5 flex size-9 items-center justify-center rounded-full bg-slate-950/50 text-white opacity-0 backdrop-blur-xs transition group-hover:opacity-100">
                      <Maximize2 className="size-4" />
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <h2 className="text-lg font-bold sm:text-xl">
                        {item.title}
                      </h2>
                      {item.caption && (
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-200 sm:text-sm">
                          {item.caption}
                        </p>
                      )}
                      {item.eventDate && (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-gold">
                          <CalendarDays className="size-3.5" />
                          {item.eventDate}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Main Photo Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gridItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openLightboxFor(item.id)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-left shadow-xs transition hover:-translate-y-0.5 hover:border-accent-border hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    {isSafeImageUrl(item.imageUrl) && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.altText ?? item.title}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="rounded-full bg-slate-950/65 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                        {GALLERY_CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                    <span className="absolute right-3 bottom-3 flex size-8 items-center justify-center rounded-full bg-slate-950/60 text-white opacity-0 backdrop-blur-xs transition group-hover:opacity-100">
                      <Maximize2 className="size-3.5" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-sm font-bold text-foreground transition group-hover:text-primary">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-1 line-clamp-2 flex-1 text-xs leading-5 text-muted-foreground">
                        {item.caption}
                      </p>
                    )}
                    {item.eventDate && (
                      <p className="mt-3 inline-flex items-center gap-1.5 border-t border-border pt-2.5 text-[11px] font-medium text-muted-foreground">
                        <CalendarDays className="size-3.5 text-primary" />
                        {item.eventDate}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-900 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 rounded-full bg-brand-gold px-2.5 py-0.5 text-[11px] font-bold text-brand-navy-deep">
                  {GALLERY_CATEGORY_LABELS[activeLightboxItem.category]}
                </span>
                <span className="truncate text-sm font-semibold">
                  {activeLightboxItem.title}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-slate-300">
                  {lightboxIndex + 1} / {filteredItems.length}
                </span>
                {isSafeImageUrl(activeLightboxItem.imageUrl) && (
                  <a
                    href={activeLightboxItem.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium hover:bg-white/20 sm:inline-flex"
                  >
                    Original
                    <ExternalLink className="size-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close lightbox"
                  className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            {/* Image Area */}
            <div className="relative flex min-h-[280px] flex-1 items-center justify-center bg-slate-950 p-3 sm:p-5">
              {filteredItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredItems.length) %
                        filteredItems.length,
                    )
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 z-10 flex size-10 items-center justify-center rounded-full bg-slate-900/75 text-white backdrop-blur-xs transition hover:bg-slate-800"
                >
                  <ChevronLeft className="size-5" />
                </button>
              )}

              {isSafeImageUrl(activeLightboxItem.imageUrl) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeLightboxItem.imageUrl}
                  alt={activeLightboxItem.altText ?? activeLightboxItem.title}
                  className="max-h-[68vh] w-auto rounded-xl object-contain"
                />
              )}

              {filteredItems.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % filteredItems.length)
                  }
                  aria-label="Next photo"
                  className="absolute right-3 z-10 flex size-10 items-center justify-center rounded-full bg-slate-900/75 text-white backdrop-blur-xs transition hover:bg-slate-800"
                >
                  <ChevronRight className="size-5" />
                </button>
              )}
            </div>

            {/* Caption Bar */}
            {(activeLightboxItem.caption || activeLightboxItem.eventDate) && (
              <div className="flex flex-col gap-1 border-t border-white/10 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-slate-200 sm:text-sm">
                  {activeLightboxItem.caption ?? ""}
                </p>
                {activeLightboxItem.eventDate && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-brand-gold">
                    <CalendarDays className="size-3.5" />
                    {activeLightboxItem.eventDate}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
