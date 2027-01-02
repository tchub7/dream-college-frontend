import { z } from "zod";

export const GALLERY_CATEGORIES = [
  "CAMPUS",
  "TRAINING",
  "SELECTIONS",
  "EVENTS",
  "HOSTEL",
  "CLASSROOM",
  "OTHER",
] as const;

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  CAMPUS: "Campus",
  TRAINING: "Training",
  SELECTIONS: "Selections",
  EVENTS: "Events",
  HOSTEL: "Hostels",
  CLASSROOM: "Classrooms",
  OTHER: "Other",
};

export const galleryItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  caption: z.string().nullable(),
  category: z.enum(GALLERY_CATEGORIES),
  imageUrl: z.string(),
  storageId: z.string().nullable(),
  altText: z.string().nullable(),
  eventDate: z.string().nullable(),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
  sortOrder: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];
export type GalleryItem = z.infer<typeof galleryItemSchema>;

export const galleryFormSchema = z.object({
  title: z.string().trim().min(2, "Enter a photo title.").max(180),
  caption: z.string().trim().max(600),
  category: z.enum(GALLERY_CATEGORIES),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Upload an image or enter a valid image URL.")
    .refine(
      (value) =>
        value.startsWith("https://") ||
        value.startsWith("http://") ||
        value.startsWith("/"),
      "Image URL must start with https://, http://, or /",
    ),
  altText: z.string().trim().max(240),
  eventDate: z.string().trim().max(60),
  sortOrder: z.number().int().min(0).max(10000),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
});

export type GalleryFormValues = z.infer<typeof galleryFormSchema>;

export interface GalleryMutationPayload {
  title: string;
  caption: string | null;
  category: GalleryCategory;
  imageUrl: string;
  storageId: string | null;
  altText: string | null;
  eventDate: string | null;
  sortOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
}

export function isSafeImageUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  return (
    url.startsWith("https://") ||
    url.startsWith("http://") ||
    url.startsWith("/")
  );
}

export function titleFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  const cleaned = withoutExt.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return "Academy Photo";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Starter showcase using existing local academy assets in /public.
 * Displayed only when the live database gallery has no uploaded photos yet.
 */
export const PREVIEW_GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    id: "preview-campus-main",
    title: "Dream Defence Academy Campus",
    caption: "Residential campus environment designed for disciplined learning and daily physical training.",
    category: "CAMPUS",
    imageUrl: "/dda-images/dream-campus.png",
    storageId: null,
    altText: "Dream Defence Academy campus view",
    eventDate: "Campus View",
    isFeatured: true,
    isPublished: true,
    sortOrder: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "preview-army-honour",
    title: "Rise With Honour — Indian Army Wing",
    caption: "Focused preparation for NDA, TES, Agniveer Army, CDS & SSC Tech selections.",
    category: "TRAINING",
    imageUrl: "/images/army/army-rise-with-honour.jpg",
    storageId: null,
    altText: "Indian Army training wing",
    eventDate: "Army Wing",
    isFeatured: true,
    isPublished: true,
    sortOrder: 2,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "preview-navy-sunset",
    title: "Indian Navy Maritime Aspiration",
    caption: "Dedicated mentorship for NDA Naval Wing, Navy SSR, MR & Coast Guard aspirants.",
    category: "SELECTIONS",
    imageUrl: "/images/navy/navy-pride-at-sunset.jpg",
    storageId: null,
    altText: "Indian Navy pride at sunset",
    eventDate: "Navy Wing",
    isFeatured: false,
    isPublished: true,
    sortOrder: 3,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "preview-airforce-sunset",
    title: "Indian Air Force Wing",
    caption: "Structured coaching for Agniveer Vayu (X & Y Groups), NDA Air Force & AFCAT.",
    category: "TRAINING",
    imageUrl: "/images/airforce/airforce-pride-at-sunset.jpg",
    storageId: null,
    altText: "Indian Air Force pride at sunset",
    eventDate: "Air Force Wing",
    isFeatured: false,
    isPublished: true,
    sortOrder: 4,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "preview-jee-neet",
    title: "Integrated IIT-JEE & NEET Program",
    caption: "Two-year integrated Intermediate (MPC/BiPC) with daily JEE, NEET & TG-EAPCET practice.",
    category: "CLASSROOM",
    imageUrl: "/images/jee-neet/jee-neet.jpg",
    storageId: null,
    altText: "Integrated IIT-JEE and NEET academy track",
    eventDate: "Academics",
    isFeatured: false,
    isPublished: true,
    sortOrder: 5,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "preview-army-uniform",
    title: "Uniform Excellence & Pride",
    caption: "20 years of shaping disciplined officers and government-service achievers since 2006.",
    category: "SELECTIONS",
    imageUrl: "/images/army/army-uniform-exhibit.jpg",
    storageId: null,
    altText: "Indian Army uniform exhibit",
    eventDate: "Defence Heritage",
    isFeatured: false,
    isPublished: true,
    sortOrder: 6,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "preview-navy-uniform",
    title: "Naval Service Showcase",
    caption: "Guidance for written examinations, physical readiness, and medical standards.",
    category: "EVENTS",
    imageUrl: "/images/navy/navy-uniform-display.jpg",
    storageId: null,
    altText: "Indian Navy uniform display",
    eventDate: "Navy Showcase",
    isFeatured: false,
    isPublished: true,
    sortOrder: 7,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "preview-airforce-uniform",
    title: "Air Force Uniform Display",
    caption: "Building confidence, leadership, and exam readiness for AFSB & Air Force entries.",
    category: "EVENTS",
    imageUrl: "/images/airforce/airforce-uniform-display.jpg",
    storageId: null,
    altText: "Indian Air Force uniform display",
    eventDate: "AF Showcase",
    isFeatured: false,
    isPublished: true,
    sortOrder: 8,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "preview-academy-poster",
    title: "Dream Defence Academy Highlights",
    caption: "2,000+ selections across Defence, Merchant Navy, Police & Civil Services.",
    category: "SELECTIONS",
    imageUrl: "/dda-images/poster-1.png",
    storageId: null,
    altText: "Dream Defence Academy poster",
    eventDate: "2006 – 2026",
    isFeatured: false,
    isPublished: true,
    sortOrder: 9,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];
