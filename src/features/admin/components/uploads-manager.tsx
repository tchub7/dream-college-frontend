"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Clipboard, Eye, FileText, FileUp, Image as ImageIcon, LoaderCircle, RotateCcw, Trash2, UploadCloud, X } from "lucide-react";
import { queryKeys } from "@/lib/query-keys";
import { useAdminMedia, useDeleteAdminMedia } from "@/features/admin/hooks/use-admin-queries";
import { AdminApiError, adminApi } from "@/features/admin/lib/api-client";
import { uploadFileSchema, type MediaItem } from "@/features/admin/lib/types";

type UploadState = "uploading" | "uploaded" | "failed" | "cancelled";
type UploadEntry = {
  id: string;
  file: File;
  state: UploadState;
  progress: number;
  media?: MediaItem;
  message?: string;
};

const formatBytes = (size: number) =>
  size < 1024 ? `${size} B` : size < 1048576 ? `${(size / 1024).toFixed(0)} KB` : `${(size / 1048576).toFixed(1)} MB`;

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);

function useObjectUrl(file: File | null) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url;
}

function FilePreviewBody({ file, compact = false }: { file: File; compact?: boolean }) {
  const url = useObjectUrl(file);
  if (!url) return null;
  if (file.type === "application/pdf") {
    return <iframe src={url} title={`Preview of ${file.name}`} className={`${compact ? "h-16" : "h-64"} w-full rounded-lg border border-border bg-white`} />;
  }
  return <img src={url} alt={`Preview of ${file.name}`} className={`${compact ? "h-16" : "h-64"} w-full rounded-lg bg-muted object-contain`} />;
}

function useUploadQueue() {
  const queryClient = useQueryClient();
  const controllers = useRef(new Map<string, AbortController>());
  const [uploads, setUploads] = useState<UploadEntry[]>([]);
  const [queueError, setQueueError] = useState<string | null>(null);

  useEffect(() => {
    const map = controllers.current;
    return () => {
      for (const c of map.values()) c.abort();
      map.clear();
    };
  }, []);

  const patchEntry = useCallback((id: string, patch: Partial<UploadEntry>) => {
    setUploads((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }, []);

  const runUpload = useCallback(async (id: string, file: File) => {
    const controller = new AbortController();
    controllers.current.set(id, controller);
    patchEntry(id, { state: "uploading", progress: 0, message: undefined, media: undefined });

    try {
      const media = await adminApi.uploadFile(file, controller.signal, (progress) => {
        patchEntry(id, { progress });
      });
      patchEntry(id, { state: "uploaded", progress: 100, media });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.media }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.overview }),
      ]);
    } catch (reason: unknown) {
      const aborted = reason instanceof DOMException && reason.name === "AbortError";
      patchEntry(id, {
        state: aborted ? "cancelled" : "failed",
        message: aborted ? undefined : reason instanceof AdminApiError ? reason.message : "Upload failed. Try again.",
      });
    } finally {
      controllers.current.delete(id);
    }
  }, [patchEntry, queryClient]);

  const addFiles = useCallback((files: FileList | File[]) => {
    setQueueError(null);
    const valid: UploadEntry[] = [];
    for (const file of Array.from(files)) {
      const check = uploadFileSchema.safeParse(file);
      if (!check.success) {
        setQueueError(check.error.issues[0]?.message ?? `${file.name} cannot be uploaded.`);
        continue;
      }
      valid.push({
        id: crypto.randomUUID?.() ?? `${file.name}-${file.lastModified}-${Math.random()}`,
        file,
        state: "uploading",
        progress: 0,
      });
    }
    if (!valid.length) return;
    setUploads((prev) => [...valid, ...prev]);
    for (const entry of valid) void runUpload(entry.id, entry.file);
  }, [runUpload]);

  const cancelUpload = useCallback((id: string) => controllers.current.get(id)?.abort(), []);
  const clearFinished = useCallback(() => {
    setUploads((prev) => prev.filter((e) => e.state === "uploading"));
  }, []);

  return { uploads, queueError, addFiles, cancelUpload, retryUpload: runUpload, clearFinished };
}

export function UploadsManager() {
  const { data, isPending, error, refetch } = useAdminMedia();
  const deleteMutation = useDeleteAdminMedia();
  const queue = useUploadQueue();

  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const media = data?.items ?? [];
  const mediaError = actionError ?? (error instanceof AdminApiError ? error.message : error ? "Could not load the media library." : null);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setActionError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
    } catch (reason: unknown) {
      setActionError(reason instanceof AdminApiError ? reason.message : "Could not delete this file.");
    } finally {
      setDeleteTarget(null);
    }
  }

  async function copyUrl(item: MediaItem) {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((id) => (id === item.id ? null : id)), 1600);
    } catch {
      setActionError("Clipboard access is unavailable in this browser.");
    }
  }

  const hasFinishedUploads = queue.uploads.some((e) => e.state !== "uploading");

  return (
    <div className="space-y-7">
      <header>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Files and assets</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Media library</h1>
        <p className="mt-2 text-sm text-muted-foreground">Upload and manage images and PDFs shared across the platform.</p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div
          onDragEnter={(e) => { e.preventDefault(); setDragging(true); }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false); }}
          onDrop={(e) => { e.preventDefault(); setDragging(false); queue.addFiles(e.dataTransfer.files); }}
          className={`rounded-2xl border border-dashed p-7 text-center transition sm:p-10 ${dragging ? "border-primary bg-primary/5" : "border-border bg-muted/30"}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            multiple
            className="sr-only"
            onChange={(e) => { if (e.target.files) queue.addFiles(e.target.files); e.target.value = ""; }}
          />
          <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-card text-primary ring-1 ring-border">
            <UploadCloud className="size-5" />
          </span>
          <p className="mt-4 text-sm font-semibold">Drop files to upload</p>
          <p className="mt-1.5 text-xs text-muted-foreground">JPG, PNG, WebP, or PDF · up to 20 MB per file</p>
          <button type="button" onClick={() => inputRef.current?.click()} className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-xs font-semibold hover:bg-muted">
            <FileUp className="size-3.5" /> Browse files
          </button>
        </div>

        {queue.queueError && <p role="alert" className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{queue.queueError}</p>}

        {queue.uploads.length > 0 && (
          <div className="mt-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Upload queue ({queue.uploads.length})</span>
              {hasFinishedUploads && (
                <button type="button" onClick={queue.clearFinished} className="text-xs font-medium text-muted-foreground hover:text-foreground">
                  Clear finished
                </button>
              )}
            </div>
            {queue.uploads.map((entry) => (
              <div key={entry.id} className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:items-center">
                <div className="overflow-hidden rounded-lg">
                  {entry.file.type === "application/pdf" ? (
                    <button type="button" onClick={() => setPreviewFile(entry.file)} className="flex h-16 w-full items-center justify-center bg-muted text-muted-foreground hover:bg-muted/70">
                      <FileText className="size-6" />
                    </button>
                  ) : (
                    <FilePreviewBody file={entry.file} compact />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">{entry.file.name}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">{formatBytes(entry.file.size)} · {entry.file.type || "Unknown"}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{entry.state === "uploading" ? `${entry.progress}%` : entry.state}</span>
                  </div>
                  {entry.state === "uploading" && (
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${entry.progress}%` }} />
                    </div>
                  )}
                  {entry.message && <p role="alert" className="mt-2 text-[11px] text-red-700 dark:text-red-300">{entry.message}</p>}
                </div>
                <div className="flex justify-end gap-1">
                  {entry.file.type === "application/pdf" && (
                    <button type="button" onClick={() => setPreviewFile(entry.file)} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted">
                      <Eye className="size-3.5" /> Preview
                    </button>
                  )}
                  {entry.state === "uploading" && (
                    <button type="button" onClick={() => queue.cancelUpload(entry.id)} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted">
                      <X className="size-3.5" /> Cancel
                    </button>
                  )}
                  {(entry.state === "failed" || entry.state === "cancelled") && (
                    <button type="button" onClick={() => void queue.retryUpload(entry.id, entry.file)} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-primary hover:bg-primary/5">
                      <RotateCcw className="size-3.5" /> Retry
                    </button>
                  )}
                  {entry.state === "uploaded" && <span className="flex size-8 items-center justify-center text-emerald-700"><Check className="size-4" /></span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Library</h2>
            <p className="mt-1 text-xs text-muted-foreground">{media.length} {media.length === 1 ? "file" : "files"}</p>
          </div>
          <button type="button" onClick={() => { setActionError(null); void refetch(); }} className="h-8 rounded-lg border border-border bg-card px-3 text-xs font-medium hover:bg-muted">
            Refresh
          </button>
        </div>

        {mediaError && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{mediaError}</div>}

        {isPending ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((n) => <div key={n} className="h-64 animate-pulse rounded-2xl bg-muted" />)}
          </div>
        ) : media.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {media.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                {item.contentType.startsWith("image/") ? (
                  <img src={item.url} alt={item.name} loading="lazy" className="h-40 w-full bg-muted/60 object-cover" />
                ) : (
                  <div className="flex h-40 flex-col items-center justify-center gap-2 bg-muted/50 text-muted-foreground">
                    <FileText className="size-8" />
                    <span className="text-[11px] font-medium uppercase">{item.contentType.split("/")[1] ?? "file"}</span>
                  </div>
                )}
                <div className="p-3.5">
                  <p className="truncate text-xs font-semibold" title={item.name}>{item.name}</p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">{item.contentType} · {formatBytes(item.size)}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">Uploaded {formatDate(item.uploadedAt)}</p>
                  <div className="mt-3 flex gap-2 border-t border-border pt-3">
                    <a href={item.url} target="_blank" rel="noreferrer" className="flex h-8 flex-1 items-center justify-center rounded-lg border border-border text-xs font-medium hover:bg-muted">Open</a>
                    <button type="button" onClick={() => void copyUrl(item)} className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted">
                      {copiedId === item.id ? <Check className="size-3.5" /> : <Clipboard className="size-3.5" />}
                      {copiedId === item.id ? "Copied" : "Copy URL"}
                    </button>
                    <button type="button" onClick={() => setDeleteTarget(item)} aria-label={`Delete ${item.name}`} className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-red-50 hover:text-red-700">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center">
            <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><ImageIcon className="size-5" /></span>
            <p className="mt-3 text-sm font-medium">Your library is empty</p>
            <p className="mt-1 text-xs text-muted-foreground">Upload an image or PDF to get started.</p>
          </div>
        )}
      </section>

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-4">
          <section role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-2xl">
            <h2 className="text-base font-semibold">Delete this file?</h2>
            <p className="mt-2 text-sm text-muted-foreground"><span className="font-medium text-foreground">{deleteTarget.name}</span> will be removed from the media library.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" disabled={deleteMutation.isPending} onClick={() => setDeleteTarget(null)} className="h-9 rounded-lg border border-border px-3.5 text-xs font-medium hover:bg-muted">Cancel</button>
              <button type="button" disabled={deleteMutation.isPending} onClick={() => void confirmDelete()} className="inline-flex h-9 items-center gap-2 rounded-lg bg-red-700 px-3.5 text-xs font-semibold text-white disabled:opacity-60">
                {deleteMutation.isPending && <LoaderCircle className="size-3.5 animate-spin" />}Delete file
              </button>
            </div>
          </section>
        </div>
      )}

      {previewFile && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-4">
          <section role="dialog" aria-modal="true" className="w-full max-w-3xl rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="truncate text-sm font-semibold">{previewFile.name}</h2>
              <button type="button" onClick={() => setPreviewFile(null)} aria-label="Close preview" className="rounded-lg p-2 text-muted-foreground hover:bg-muted"><X className="size-4" /></button>
            </div>
            <FilePreviewBody file={previewFile} />
          </section>
        </div>
      )}
    </div>
  );
}