"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Images,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { z } from "zod";
import { AdminApiError, adminApi } from "@/features/admin/lib/api-client";
import {
  useAdminGallery,
  useCreateGalleryItem,
  useDeleteGalleryItem,
  useUpdateGalleryItem,
} from "@/features/gallery/hooks/use-gallery-queries";
import {
  GALLERY_CATEGORIES,
  GALLERY_CATEGORY_LABELS,
  galleryFormSchema,
  isSafeImageUrl,
  titleFromFilename,
  type GalleryCategory,
  type GalleryFormValues,
  type GalleryItem,
  type GalleryMutationPayload,
} from "@/features/gallery/lib/types";

const imageFileSchema = z
  .file()
  .max(20 * 1024 * 1024, "Images must be 20 MB or smaller.")
  .mime(["image/jpeg", "image/png", "image/webp"], "Only JPG, PNG, and WebP images are allowed.");

const EMPTY_FORM: GalleryFormValues = {
  title: "",
  caption: "",
  category: "CAMPUS",
  imageUrl: "",
  altText: "",
  eventDate: "",
  sortOrder: 0,
  isFeatured: false,
  isPublished: true,
};

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

type UploadQueueItem = {
  tempId: string;
  name: string;
  progress: number;
  status: "uploading" | "saving" | "error";
  error?: string;
};

const inputBase =
  "w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition outline-none focus:border-ring focus:ring-2 focus:ring-ring/20";

const labelBase = "mb-1.5 block text-xs font-semibold text-foreground";

export function AdminGalleryManager() {
  const { data: items = [], isPending, isFetching, error, refetch } =
    useAdminGallery();
  const createMutation = useCreateGalleryItem();
  const updateMutation = useUpdateGalleryItem();
  const deleteMutation = useDeleteGalleryItem();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | GalleryCategory>("ALL");
  const [uploadCategory, setUploadCategory] = useState<GalleryCategory>("CAMPUS");
  const [uploadPublished, setUploadPublished] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [modalUploading, setModalUploading] = useState(false);
  const [modalStorageId, setModalStorageId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const bulkInputRef = useRef<HTMLInputElement>(null);
  const modalFileRef = useRef<HTMLInputElement>(null);
  const controllersRef = useRef(new Map<string, AbortController>());

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<GalleryFormValues>({
    resolver: zodResolver(galleryFormSchema),
    defaultValues: EMPTY_FORM,
  });

  const watchedImageUrl = useWatch({ control, name: "imageUrl" });
  const watchedFeatured = useWatch({ control, name: "isFeatured" });
  const watchedPublished = useWatch({ control, name: "isPublished" });

  useEffect(() => {
    const map = controllersRef.current;
    return () => {
      for (const c of map.values()) c.abort();
      map.clear();
    };
  }, []);

  useEffect(() => {
    if (!modalOpen && !deleteTarget) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (deleteTarget && !deleteMutation.isPending) {
        setDeleteTarget(null);
      } else if (modalOpen && !isSubmitting && !modalUploading) {
        setModalOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, deleteTarget, deleteMutation.isPending, isSubmitting, modalUploading]);

  const stats = useMemo(() => {
    let published = 0;
    let featured = 0;
    let hidden = 0;
    for (const item of items) {
      if (item.isPublished) published += 1;
      else hidden += 1;
      if (item.isFeatured) featured += 1;
    }
    return { total: items.length, published, featured, hidden };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.caption?.toLowerCase().includes(q) ?? false) ||
        (item.eventDate?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, search, categoryFilter]);

  async function handleBulkFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setFeedback(null);

    const files = Array.from(fileList);
    if (bulkInputRef.current) bulkInputRef.current.value = "";

    let successCount = 0;
    let failCount = 0;

    for (const file of files) {
      const check = imageFileSchema.safeParse(file);
      if (!check.success) {
        failCount += 1;
        setFeedback({
          type: "error",
          text:
            check.error.issues[0]?.message ??
            `${file.name} is not a supported image (JPG, PNG, WebP, max 20 MB).`,
        });
        continue;
      }

      const tempId =
        crypto.randomUUID?.() ?? `${file.name}-${Date.now()}-${Math.random()}`;
      const controller = new AbortController();
      controllersRef.current.set(tempId, controller);

      setUploadQueue((prev) => [
        ...prev,
        { tempId, name: file.name, progress: 0, status: "uploading" },
      ]);

      try {
        const media = await adminApi.uploadFile(
          file,
          controller.signal,
          (progress) => {
            setUploadQueue((prev) =>
              prev.map((q) =>
                q.tempId === tempId ? { ...q, progress } : q,
              ),
            );
          },
        );

        setUploadQueue((prev) =>
          prev.map((q) =>
            q.tempId === tempId ? { ...q, progress: 100, status: "saving" } : q,
          ),
        );

        const defaultTitle = titleFromFilename(file.name);
        await createMutation.mutateAsync({
          title: defaultTitle,
          caption: null,
          category: uploadCategory,
          imageUrl: media.url,
          storageId: media.id,
          altText: defaultTitle,
          eventDate: null,
          sortOrder: 0,
          isFeatured: false,
          isPublished: uploadPublished,
        });

        successCount += 1;
        setUploadQueue((prev) => prev.filter((q) => q.tempId !== tempId));
      } catch (err: unknown) {
        failCount += 1;
        const message =
          err instanceof AdminApiError || err instanceof Error
            ? err.message
            : "Upload failed. Check storage settings.";
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.tempId === tempId ? { ...q, status: "error", error: message } : q,
          ),
        );
      } finally {
        controllersRef.current.delete(tempId);
      }
    }

    if (successCount > 0) {
      setFeedback({
        type: failCount > 0 ? "error" : "success",
        text:
          failCount > 0
            ? `Uploaded ${successCount} photo(s); ${failCount} failed.`
            : `Uploaded ${successCount} photo${successCount === 1 ? "" : "s"} to ${GALLERY_CATEGORY_LABELS[uploadCategory]}. Click edit on any card to add captions or details.`,
      });
    }
  }

  async function handleModalImageUpload(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;
    if (modalFileRef.current) modalFileRef.current.value = "";
    setFormError(null);

    const check = imageFileSchema.safeParse(file);
    if (!check.success) {
      setFormError(
        check.error.issues[0]?.message ??
          "Only JPG, PNG, and WebP images up to 20 MB are allowed.",
      );
      return;
    }

    setModalUploading(true);
    const controller = new AbortController();
    try {
      const media = await adminApi.uploadFile(file, controller.signal, () => {});
      setValue("imageUrl", media.url, { shouldValidate: true });
      setModalStorageId(media.id);
    } catch (err: unknown) {
      setFormError(
        err instanceof AdminApiError || err instanceof Error
          ? err.message
          : "Image upload failed.",
      );
    } finally {
      setModalUploading(false);
    }
  }

  function openCreate() {
    setEditingItem(null);
    setModalStorageId(null);
    setFormError(null);
    reset({
      ...EMPTY_FORM,
      category: uploadCategory,
      isPublished: uploadPublished,
    });
    setModalOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setEditingItem(item);
    setModalStorageId(item.storageId);
    setFormError(null);
    reset({
      title: item.title,
      caption: item.caption ?? "",
      category: item.category,
      imageUrl: item.imageUrl,
      altText: item.altText ?? "",
      eventDate: item.eventDate ?? "",
      sortOrder: item.sortOrder,
      isFeatured: item.isFeatured,
      isPublished: item.isPublished,
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingItem(null);
    setModalStorageId(null);
    setFormError(null);
  }

  async function onSubmit(values: GalleryFormValues) {
    setFormError(null);
    setFeedback(null);

    const payload: GalleryMutationPayload = {
      title: values.title.trim(),
      caption: emptyToNull(values.caption),
      category: values.category,
      imageUrl: values.imageUrl.trim(),
      storageId: modalStorageId,
      altText: emptyToNull(values.altText) ?? values.title.trim(),
      eventDate: emptyToNull(values.eventDate),
      sortOrder: values.sortOrder,
      isFeatured: values.isFeatured,
      isPublished: values.isPublished,
    };

    try {
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem.id, payload });
        setFeedback({ type: "success", text: `Updated "${payload.title}".` });
      } else {
        await createMutation.mutateAsync(payload);
        setFeedback({ type: "success", text: `Added "${payload.title}" to gallery.` });
      }
      closeModal();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Could not save gallery photo.",
      );
    }
  }

  async function quickPatch(
    item: GalleryItem,
    patch: Partial<GalleryMutationPayload>,
    successMsg: string,
  ) {
    setBusyId(item.id);
    setFeedback(null);
    try {
      await updateMutation.mutateAsync({ id: item.id, payload: patch });
      setFeedback({ type: "success", text: successMsg });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Update failed.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setFeedback(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setFeedback({
        type: "success",
        text: `Removed "${deleteTarget.title}" from gallery.`,
      });
      setDeleteTarget(null);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not delete photo.",
      });
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Photo Gallery
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload campus, training, selections, and event photos displayed on the public{" "}
            <Link href="/gallery" target="_blank" className="font-medium text-primary hover:underline">
              /gallery
            </Link>{" "}
            page.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-medium text-foreground transition hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover"
          >
            <Plus className="size-4" />
            Add photo
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-destructive-border bg-destructive-soft text-destructive-soft-foreground"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <span className="flex-1">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="rounded p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total photos" value={stats.total} />
        <StatCard label="Published (live)" value={stats.published} accent="emerald" />
        <StatCard label="Featured" value={stats.featured} accent="amber" />
        <StatCard label="Hidden / draft" value={stats.hidden} accent="slate" />
      </div>

      {/* Bulk Quick Upload Zone */}
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-foreground">
              Quick Multi-Photo Upload
            </h2>
            <p className="text-xs text-muted-foreground">
              Drop or pick multiple images at once (JPG, PNG, WebP · max 20 MB each).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as GalleryCategory)}
              aria-label="Default upload category"
              className="rounded-xl border border-input bg-surface px-3 py-2 text-xs font-medium text-foreground outline-none focus:border-ring"
            >
              {GALLERY_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {GALLERY_CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={uploadPublished}
                onChange={(e) => setUploadPublished(e.target.checked)}
                className="size-4 rounded border-input accent-primary"
              />
              Publish immediately
            </label>
          </div>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleBulkFiles(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-border bg-muted/25 hover:border-primary/60 hover:bg-muted/50"
          }`}
        >
          <UploadCloud className="size-8 text-primary" />
          <p className="mt-2.5 text-sm font-semibold text-foreground">
            Drag & drop photos here, or click to browse
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Uploads to Supabase Storage and saves directly to {GALLERY_CATEGORY_LABELS[uploadCategory]}
          </p>
          <input
            ref={bulkInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(e) => void handleBulkFiles(e.target.files)}
          />
        </label>

        {uploadQueue.length > 0 && (
          <div className="mt-4 space-y-2">
            {uploadQueue.map((q) => (
              <div
                key={q.tempId}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                  q.status === "error"
                    ? "border-destructive-border bg-destructive-soft text-destructive-soft-foreground"
                    : "border-border bg-muted/40 text-foreground"
                }`}
              >
                {q.status === "error" ? (
                  <AlertCircle className="size-4 shrink-0" />
                ) : (
                  <LoaderCircle className="size-4 shrink-0 animate-spin text-primary" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{q.name}</span>
                    <span className="shrink-0">
                      {q.status === "saving"
                        ? "Saving…"
                        : q.status === "error"
                          ? "Failed"
                          : `${q.progress}%`}
                    </span>
                  </div>
                  {q.status === "error" ? (
                    <p className="mt-0.5 text-[11px] opacity-90">{q.error}</p>
                  ) : (
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${q.progress}%` }}
                      />
                    </div>
                  )}
                </div>
                {q.status === "error" && (
                  <button
                    type="button"
                    onClick={() =>
                      setUploadQueue((prev) =>
                        prev.filter((entry) => entry.tempId !== q.tempId),
                      )
                    }
                    aria-label="Dismiss failed upload"
                    className="rounded p-1 hover:bg-black/5"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search photos by title, caption, or date…"
            className={`${inputBase} pl-10`}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as "ALL" | GalleryCategory)
          }
          aria-label="Filter by category"
          className={`${inputBase} w-full sm:w-44`}
        >
          <option value="ALL">All categories</option>
          {GALLERY_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {GALLERY_CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((card) => (
            <div
              key={card}
              className="h-64 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center">
          <AlertCircle className="mx-auto size-8 text-destructive" />
          <h2 className="mt-3 text-base font-semibold text-foreground">
            Could not load gallery
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "Check backend API and database migrations."}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
          >
            <RefreshCw className="size-4" />
            Try again
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <Images className="mx-auto size-9 text-muted-foreground/70" />
          <h2 className="mt-3 text-base font-semibold text-foreground">
            {items.length === 0
              ? "No gallery photos uploaded yet"
              : "No photos match your filter"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length === 0
              ? "Upload images above to replace the default campus preview on /gallery."
              : "Try clearing your search or picking another category."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                {isSafeImageUrl(item.imageUrl) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.altText ?? item.title}
                    className={`h-full w-full object-cover transition duration-300 ${
                      !item.isPublished ? "opacity-50 grayscale" : ""
                    }`}
                  />
                )}
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-slate-950/70 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                    {GALLERY_CATEGORY_LABELS[item.category]}
                  </span>
                  {item.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold px-2 py-0.5 text-[11px] font-bold text-brand-navy-deep">
                      <Star className="size-3 fill-current" />
                      Featured
                    </span>
                  )}
                </div>
                {!item.isPublished && (
                  <span className="absolute right-2.5 bottom-2.5 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold text-slate-950">
                    Hidden
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="line-clamp-1 text-sm font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1 line-clamp-2 flex-1 text-xs text-muted-foreground">
                  {item.caption ?? "No caption added yet."}
                </p>
                {item.eventDate && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <CalendarDays className="size-3.5" />
                    {item.eventDate}
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between gap-1 border-t border-border pt-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() =>
                        void quickPatch(
                          item,
                          { isPublished: !item.isPublished },
                          item.isPublished
                            ? `Hidden "${item.title}" from public gallery.`
                            : `Published "${item.title}".`,
                        )
                      }
                      title={item.isPublished ? "Hide from gallery" : "Publish to gallery"}
                      className={`rounded-lg p-1.5 transition disabled:opacity-50 ${
                        item.isPublished
                          ? "text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
                          : "text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {item.isPublished ? (
                        <Eye className="size-4" />
                      ) : (
                        <EyeOff className="size-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() =>
                        void quickPatch(
                          item,
                          { isFeatured: !item.isFeatured },
                          item.isFeatured
                            ? `Unfeatured "${item.title}".`
                            : `Marked "${item.title}" as featured.`,
                        )
                      }
                      title={item.isFeatured ? "Remove featured" : "Mark as featured"}
                      className={`rounded-lg p-1.5 transition disabled:opacity-50 ${
                        item.isFeatured
                          ? "text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/50"
                          : "text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      <Star
                        className={`size-4 ${item.isFeatured ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {isSafeImageUrl(item.imageUrl) && (
                      <a
                        href={item.imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open image"
                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      title="Edit details"
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      title="Delete photo"
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
        >
          <div className="my-4 w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2
                  id="gallery-modal-title"
                  className="text-lg font-bold text-foreground"
                >
                  {editingItem ? "Edit photo details" : "Add gallery photo"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Upload an image file or paste an image URL.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting || modalUploading}
                aria-label="Close modal"
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <X className="size-4" />
              </button>
            </div>

            <form
              onSubmit={(event) => {
                void handleSubmit(onSubmit)(event);
              }}
              className="divide-y divide-border"
            >
              <div className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs text-destructive-soft-foreground"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Image Preview & Upload */}
                <div className="space-y-2.5">
                  <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
                    {isSafeImageUrl(watchedImageUrl) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={watchedImageUrl}
                        alt="Selected preview"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="text-center text-xs text-muted-foreground">
                        <Images className="mx-auto size-8 opacity-60" />
                        <p className="mt-1">No image selected yet</p>
                      </div>
                    )}
                    {modalUploading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50 text-white">
                        <LoaderCircle className="size-6 animate-spin" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-muted">
                      <UploadCloud className="size-4 text-primary" />
                      {modalUploading ? "Uploading…" : "Upload image file"}
                      <input
                        ref={modalFileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={modalUploading}
                        onChange={(e) => void handleModalImageUpload(e.target.files)}
                      />
                    </label>
                    <span className="text-[11px] text-muted-foreground">
                      or paste URL below
                    </span>
                  </div>

                  <div>
                    <label htmlFor="gl-url" className={labelBase}>
                      Image URL *
                    </label>
                    <input
                      id="gl-url"
                      type="text"
                      placeholder="https://... or /images/..."
                      className={inputBase}
                      {...register("imageUrl")}
                    />
                    {errors.imageUrl && (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.imageUrl.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="gl-title" className={labelBase}>
                    Title *
                  </label>
                  <input
                    id="gl-title"
                    type="text"
                    placeholder="e.g. Morning Physical Training Ground"
                    className={inputBase}
                    {...register("title")}
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gl-category" className={labelBase}>
                      Category *
                    </label>
                    <select
                      id="gl-category"
                      className={inputBase}
                      {...register("category")}
                    >
                      {GALLERY_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {GALLERY_CATEGORY_LABELS[category]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="gl-date" className={labelBase}>
                      Event / Label Date
                    </label>
                    <input
                      id="gl-date"
                      type="text"
                      placeholder="e.g. Jan 2027 / Passing Out"
                      className={inputBase}
                      {...register("eventDate")}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="gl-caption" className={labelBase}>
                    Caption
                  </label>
                  <textarea
                    id="gl-caption"
                    rows={3}
                    placeholder="Short description shown under the photo and inside the lightbox."
                    className={inputBase}
                    {...register("caption")}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="gl-alt" className={labelBase}>
                      Alt text (accessibility)
                    </label>
                    <input
                      id="gl-alt"
                      type="text"
                      placeholder="Describe the photo"
                      className={inputBase}
                      {...register("altText")}
                    />
                  </div>
                  <div>
                    <label htmlFor="gl-order" className={labelBase}>
                      Sort order (lower shows first)
                    </label>
                    <input
                      id="gl-order"
                      type="number"
                      min={0}
                      max={10000}
                      className={inputBase}
                      {...register("sortOrder", { valueAsNumber: true })}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                      watchedPublished
                        ? "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30"
                        : "border-border bg-card"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 rounded border-input accent-primary"
                      {...register("isPublished")}
                    />
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Published
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Visible on /gallery page
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                      watchedFeatured
                        ? "border-accent-border bg-accent-soft/60"
                        : "border-border bg-card"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 rounded border-input accent-primary"
                      {...register("isFeatured")}
                    />
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Featured
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Shown in top highlight band
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 bg-muted/30 px-6 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting || modalUploading}
                  className="h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || modalUploading}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover disabled:opacity-60"
                >
                  {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
                  {editingItem ? "Save changes" : "Add photo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-gallery-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2
              id="delete-gallery-title"
              className="text-lg font-bold text-foreground"
            >
              Delete gallery photo?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {deleteTarget.title}
              </span>{" "}
              will be removed from the public gallery. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleteMutation.isPending}
                className="h-9 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={deleteMutation.isPending}
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-destructive px-4 text-sm font-semibold text-destructive-foreground hover:bg-destructive-hover disabled:opacity-60"
              >
                {deleteMutation.isPending && (
                  <LoaderCircle className="size-4 animate-spin" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "emerald" | "amber" | "slate";
}) {
  const dotClass =
    accent === "emerald"
      ? "bg-emerald-500"
      : accent === "amber"
        ? "bg-amber-500"
        : accent === "slate"
          ? "bg-slate-400"
          : "bg-primary";
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className={`size-2 rounded-full ${dotClass}`} />
        {label}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
        {value}
      </p>
    </div>
  );
}
