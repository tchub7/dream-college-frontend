"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Bell,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  Paperclip,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { AdminApiError, adminApi } from "@/features/admin/lib/api-client";
import { uploadFileSchema } from "@/features/admin/lib/types";
import {
  useAdminNotifications,
  useCreateNotification,
  useDeleteNotification,
  useUpdateNotification,
} from "@/features/notifications/hooks/use-notifications-queries";
import {
  CATEGORY_LABELS,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_STATUSES,
  formatShortDate,
  isSafeHttpUrl,
  notificationAttachmentSchema,
  notificationFormSchema,
  type JobNotificationItem,
  type NotificationAttachment,
  type NotificationCategory,
  type NotificationFormValues,
  type NotificationMutationPayload,
  type NotificationStatus,
} from "@/features/notifications/lib/types";

const MAX_ATTACHMENTS = 3;

const EMPTY_FORM: NotificationFormValues = {
  title: "",
  organization: "",
  category: "DEFENCE",
  status: "ACTIVE",
  summary: "",
  description: "",
  vacancies: "",
  qualification: "",
  ageLimit: "",
  salary: "",
  location: "",
  applicationFee: "",
  selectionProcess: "",
  requirementsText: "",
  startDate: "",
  lastDate: "",
  examDate: "",
  pdfUrl: "",
  applyUrl: "",
  showInRibbon: true,
  isPinned: false,
};

function toFormValues(item: JobNotificationItem): NotificationFormValues {
  return {
    title: item.title,
    organization: item.organization,
    category: item.category,
    status: item.status,
    summary: item.summary,
    description: item.description,
    vacancies: item.vacancies ?? "",
    qualification: item.qualification ?? "",
    ageLimit: item.ageLimit ?? "",
    salary: item.salary ?? "",
    location: item.location ?? "",
    applicationFee: item.applicationFee ?? "",
    selectionProcess: item.selectionProcess ?? "",
    requirementsText: item.requirements.join("\n"),
    startDate: item.startDate ?? "",
    lastDate: item.lastDate ?? "",
    examDate: item.examDate ?? "",
    pdfUrl: item.pdfUrl ?? "",
    applyUrl: item.applyUrl ?? "",
    showInRibbon: item.showInRibbon,
    isPinned: item.isPinned,
  };
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function formatBytes(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function statusBadgeClass(status: NotificationStatus): string {
  if (status === "ACTIVE") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300";
  }
  if (status === "DRAFT") {
    return "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300";
  }
  return "border-border bg-muted text-muted-foreground";
}

type UploadingEntry = {
  tempId: string;
  name: string;
  progress: number;
};

const inputBase =
  "w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition outline-none focus:border-ring focus:ring-2 focus:ring-ring/20";

const labelBase = "mb-1.5 block text-xs font-semibold text-foreground";

export function AdminNotificationsManager() {
  const { data: items = [], isPending, isFetching, error, refetch } =
    useAdminNotifications();
  const createMutation = useCreateNotification();
  const updateMutation = useUpdateNotification();
  const deleteMutation = useDeleteNotification();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | NotificationCategory>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | NotificationStatus>("ALL");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<JobNotificationItem | null>(null);
  const [attachments, setAttachments] = useState<NotificationAttachment[]>([]);
  const [uploading, setUploading] = useState<UploadingEntry[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobNotificationItem | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadControllersRef = useRef(new Map<string, AbortController>());

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<NotificationFormValues>({
    resolver: zodResolver(notificationFormSchema),
    defaultValues: EMPTY_FORM,
  });

  const watchedShowInRibbon = useWatch({ control, name: "showInRibbon" });
  const watchedIsPinned = useWatch({ control, name: "isPinned" });

  useEffect(() => {
    const controllers = uploadControllersRef.current;
    return () => {
      for (const controller of controllers.values()) controller.abort();
      controllers.clear();
    };
  }, []);

  useEffect(() => {
    if (!modalOpen && !deleteTarget) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (deleteTarget && !deleteMutation.isPending) {
        setDeleteTarget(null);
      } else if (modalOpen && !isSubmitting && uploading.length === 0) {
        setModalOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, deleteTarget, deleteMutation.isPending, isSubmitting, uploading.length]);

  const stats = useMemo(() => {
    let active = 0;
    let inRibbon = 0;
    let pinned = 0;
    for (const item of items) {
      if (item.status === "ACTIVE") active += 1;
      if (item.status === "ACTIVE" && item.showInRibbon) inRibbon += 1;
      if (item.isPinned) pinned += 1;
    }
    return { total: items.length, active, inRibbon, pinned };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [items, search, categoryFilter, statusFilter]);

  function openCreate() {
    setEditingItem(null);
    setAttachments([]);
    setUploading([]);
    setUploadError(null);
    setFormError(null);
    reset(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(item: JobNotificationItem) {
    setEditingItem(item);
    setAttachments(item.attachments);
    setUploading([]);
    setUploadError(null);
    setFormError(null);
    reset(toFormValues(item));
    setModalOpen(true);
  }

  function closeModal() {
    for (const controller of uploadControllersRef.current.values()) {
      controller.abort();
    }
    uploadControllersRef.current.clear();
    setUploading([]);
    setModalOpen(false);
    setEditingItem(null);
    setFormError(null);
    setUploadError(null);
  }

  async function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);

    const remainingSlots = MAX_ATTACHMENTS - attachments.length - uploading.length;
    if (remainingSlots <= 0) {
      setUploadError(`Maximum ${MAX_ATTACHMENTS} attachments allowed per notification.`);
      return;
    }

    const picked = Array.from(fileList);
    if (picked.length > remainingSlots) {
      setUploadError(
        `You can only add ${remainingSlots} more file${remainingSlots === 1 ? "" : "s"} (max ${MAX_ATTACHMENTS} total).`,
      );
    }

    const toUpload = picked.slice(0, remainingSlots);
    if (fileInputRef.current) fileInputRef.current.value = "";

    for (const file of toUpload) {
      const check = uploadFileSchema.safeParse(file);
      if (!check.success) {
        setUploadError(
          check.error.issues[0]?.message ??
            `${file.name} must be a JPG, PNG, WebP, or PDF (max 20 MB).`,
        );
        continue;
      }

      const tempId =
        crypto.randomUUID?.() ?? `${file.name}-${Date.now()}-${Math.random()}`;
      const controller = new AbortController();
      uploadControllersRef.current.set(tempId, controller);
      setUploading((prev) => [...prev, { tempId, name: file.name, progress: 0 }]);

      try {
        const media = await adminApi.uploadFile(file, controller.signal, (progress) => {
          setUploading((prev) =>
            prev.map((entry) =>
              entry.tempId === tempId ? { ...entry, progress } : entry,
            ),
          );
        });

        const parsedAttachment = notificationAttachmentSchema.safeParse({
          id: media.id,
          name: media.name,
          url: media.url,
          contentType: media.contentType,
          size: media.size,
        });

        if (!parsedAttachment.success) {
          setUploadError(
            `${file.name} uploaded with an unsupported format or empty file size.`,
          );
        } else {
          setAttachments((prev) =>
            prev.length < MAX_ATTACHMENTS ? [...prev, parsedAttachment.data] : prev,
          );
        }
      } catch (err: unknown) {
        const isAbort = err instanceof DOMException && err.name === "AbortError";
        if (!isAbort) {
          setUploadError(
            err instanceof AdminApiError
              ? err.message
              : `Failed to upload ${file.name}. Check storage configuration.`,
          );
        }
      } finally {
        uploadControllersRef.current.delete(tempId);
        setUploading((prev) => prev.filter((entry) => entry.tempId !== tempId));
      }
    }
  }

  function removeAttachment(id: string) {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  }

  async function onSubmit(values: NotificationFormValues) {
    if (uploading.length > 0) {
      setFormError("Please wait for file uploads to finish before saving.");
      return;
    }

    setFormError(null);
    setFeedback(null);

    const requirements = values.requirementsText
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-•*]\s*/, "").trim())
      .filter((line) => line.length > 0)
      .slice(0, 25);

    const payload: NotificationMutationPayload = {
      title: values.title.trim(),
      organization: values.organization.trim(),
      category: values.category,
      status: values.status,
      summary: values.summary.trim(),
      description: values.description.trim(),
      vacancies: emptyToNull(values.vacancies),
      qualification: emptyToNull(values.qualification),
      ageLimit: emptyToNull(values.ageLimit),
      salary: emptyToNull(values.salary),
      location: emptyToNull(values.location),
      applicationFee: emptyToNull(values.applicationFee),
      selectionProcess: emptyToNull(values.selectionProcess),
      requirements,
      startDate: emptyToNull(values.startDate),
      lastDate: emptyToNull(values.lastDate),
      examDate: emptyToNull(values.examDate),
      pdfUrl: emptyToNull(values.pdfUrl),
      applyUrl: emptyToNull(values.applyUrl),
      attachments: attachments.slice(0, MAX_ATTACHMENTS),
      showInRibbon: values.showInRibbon,
      isPinned: values.isPinned,
    };

    try {
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem.id, payload });
        setFeedback({ type: "success", text: `Updated "${payload.title}".` });
      } else {
        await createMutation.mutateAsync(payload);
        setFeedback({ type: "success", text: `Published "${payload.title}".` });
      }
      closeModal();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Could not save notification.",
      );
    }
  }

  async function toggleRibbon(item: JobNotificationItem) {
    setFeedback(null);
    setTogglingId(item.id);
    try {
      await updateMutation.mutateAsync({
        id: item.id,
        payload: { showInRibbon: !item.showInRibbon },
      });
      setFeedback({
        type: "success",
        text: item.showInRibbon
          ? `Removed "${item.title}" from the navbar ribbon.`
          : `Added "${item.title}" to the navbar ribbon.`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not update ribbon visibility.",
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setFeedback(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setFeedback({
        type: "success",
        text: `Deleted "${deleteTarget.title}".`,
      });
      setDeleteTarget(null);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Could not delete notification.",
      });
      setDeleteTarget(null);
    }
  }

  const remainingSlots = MAX_ATTACHMENTS - attachments.length - uploading.length;

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Job Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish updates shown on the public notifications page and the top navbar scrolling ribbon.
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
            Add notification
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

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total updates" value={stats.total} />
        <StatCard label="Active (live)" value={stats.active} accent="emerald" />
        <StatCard label="In navbar ribbon" value={stats.inRibbon} accent="sky" />
        <StatCard label="Pinned" value={stats.pinned} accent="amber" />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, organization, or summary…"
            className={`${inputBase} pl-10`}
          />
        </div>
        <div className="flex flex-wrap gap-2.5 sm:flex-nowrap">
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as "ALL" | NotificationCategory)
            }
            aria-label="Filter by category"
            className={`${inputBase} w-full sm:w-44`}
          >
            <option value="ALL">All categories</option>
            {NOTIFICATION_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | NotificationStatus)
            }
            aria-label="Filter by status"
            className={`${inputBase} w-full sm:w-36`}
          >
            <option value="ALL">All status</option>
            {NOTIFICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0) + status.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table / States */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {isPending ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-16 animate-pulse rounded-xl bg-muted/70"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <AlertCircle className="mx-auto size-8 text-destructive" />
            <h2 className="mt-3 text-base font-semibold text-foreground">
              Could not load notifications
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "Check that the backend API and database migrations are running."}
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
          <div className="p-12 text-center">
            <Bell className="mx-auto size-9 text-muted-foreground/70" />
            <h2 className="mt-3 text-base font-semibold text-foreground">
              {items.length === 0
                ? "No notifications yet"
                : "No notifications match your filters"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {items.length === 0
                ? "Create your first job update with PDF/image attachments and ribbon visibility."
                : "Try clearing your search or selecting a different category/status."}
            </p>
            {items.length === 0 && (
              <button
                type="button"
                onClick={openCreate}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <Plus className="size-4" />
                Add first notification
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-5 py-3.5">Notification</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Last Date</th>
                  <th className="px-4 py-3.5">Files</th>
                  <th className="px-4 py-3.5 text-center">Ribbon</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-muted/35"
                  >
                    <td className="max-w-sm px-5 py-4">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate font-semibold text-foreground">
                              {item.title}
                            </p>
                            {item.isPinned && (
                              <span
                                title="Pinned to top"
                                className="inline-flex items-center gap-0.5 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-soft-foreground"
                              >
                                <Pin className="size-3" />
                                Pin
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {item.organization}
                          </p>
                          <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground/80">
                            Published {formatShortDate(item.publishedAt)}
                            {item.vacancies ? ` · ${item.vacancies} vacancies` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary-soft-foreground">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(item.status)}`}
                      >
                        {item.status.charAt(0) + item.status.slice(1).toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-foreground">
                      {item.lastDate ? (
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="size-3.5 text-muted-foreground" />
                          {item.lastDate}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2 py-1 text-xs font-medium text-foreground">
                        <Paperclip className="size-3.5 text-muted-foreground" />
                        {item.attachments.length}/{MAX_ATTACHMENTS}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => void toggleRibbon(item)}
                        disabled={togglingId === item.id}
                        title={
                          item.showInRibbon
                            ? "Hide from navbar ribbon"
                            : "Show in navbar ribbon"
                        }
                        aria-pressed={item.showInRibbon}
                        className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition disabled:opacity-50 ${
                          item.showInRibbon
                            ? "border-info-border bg-info-soft text-info-soft-foreground"
                            : "border-border bg-card text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        {togglingId === item.id ? (
                          <LoaderCircle className="size-3 animate-spin" />
                        ) : (
                          <Bell className="size-3" />
                        )}
                        {item.showInRibbon ? "On" : "Off"}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/notifications?id=${encodeURIComponent(item.slug)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Preview public page"
                          className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                        >
                          <ExternalLink className="size-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title="Edit notification"
                          className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          title="Delete notification"
                          className="rounded-lg p-2 text-muted-foreground transition hover:bg-destructive-soft hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notification-modal-title"
        >
          <div className="my-4 w-full max-w-3xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2
                  id="notification-modal-title"
                  className="text-lg font-bold text-foreground"
                >
                  {editingItem ? "Edit notification" : "Add job notification"}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Attach up to {MAX_ATTACHMENTS} images or PDFs, add PDF/apply links, and control top ribbon visibility.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting}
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
              <div className="max-h-[72vh] space-y-6 overflow-y-auto px-6 py-5">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-3 text-xs font-medium text-destructive-soft-foreground"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Basic Info */}
                <section className="space-y-4">
                  <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    1. Basic Information
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="nf-title" className={labelBase}>
                        Notification Title *
                      </label>
                      <input
                        id="nf-title"
                        type="text"
                        placeholder="e.g. Indian Army Agniveer Recruitment 2027"
                        className={inputBase}
                        {...register("title")}
                      />
                      {errors.title && (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.title.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="nf-org" className={labelBase}>
                        Organization / Board *
                      </label>
                      <input
                        id="nf-org"
                        type="text"
                        placeholder="e.g. Indian Army / UPSC / NTA"
                        className={inputBase}
                        {...register("organization")}
                      />
                      {errors.organization && (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.organization.message}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="nf-category" className={labelBase}>
                          Category *
                        </label>
                        <select
                          id="nf-category"
                          className={inputBase}
                          {...register("category")}
                        >
                          {NOTIFICATION_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {CATEGORY_LABELS[category]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="nf-status" className={labelBase}>
                          Status *
                        </label>
                        <select
                          id="nf-status"
                          className={inputBase}
                          {...register("status")}
                        >
                          {NOTIFICATION_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status.charAt(0) + status.slice(1).toLowerCase()}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="nf-summary" className={labelBase}>
                        Short Summary (shown in Navbar Scrolling Ribbon) *
                      </label>
                      <input
                        id="nf-summary"
                        type="text"
                        placeholder="e.g. Indian Army Agniveer 2027 online applications open — Last date 15 Mar 2027"
                        className={inputBase}
                        {...register("summary")}
                      />
                      {errors.summary && (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.summary.message}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="nf-description" className={labelBase}>
                        Full Job Details / Overview *
                      </label>
                      <textarea
                        id="nf-description"
                        rows={4}
                        placeholder="Write complete details about posts, rally dates, instructions, and how students should prepare or apply…"
                        className={inputBase}
                        {...register("description")}
                      />
                      {errors.description && (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.description.message}
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* Important Dates */}
                <section className="space-y-4">
                  <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    2. Important Dates (When)
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="nf-start" className={labelBase}>
                        Application Start Date
                      </label>
                      <input
                        id="nf-start"
                        type="text"
                        placeholder="e.g. 01 Feb 2027"
                        className={inputBase}
                        {...register("startDate")}
                      />
                    </div>
                    <div>
                      <label htmlFor="nf-last" className={labelBase}>
                        Last Date to Apply
                      </label>
                      <input
                        id="nf-last"
                        type="text"
                        placeholder="e.g. 15 Mar 2027"
                        className={inputBase}
                        {...register("lastDate")}
                      />
                    </div>
                    <div>
                      <label htmlFor="nf-exam" className={labelBase}>
                        Exam / Rally Date
                      </label>
                      <input
                        id="nf-exam"
                        type="text"
                        placeholder="e.g. May 2027"
                        className={inputBase}
                        {...register("examDate")}
                      />
                    </div>
                  </div>
                </section>

                {/* Eligibility & Job Specs */}
                <section className="space-y-4">
                  <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    3. Job Details & Eligibility (What)
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="nf-vacancies" className={labelBase}>
                        Total Vacancies
                      </label>
                      <input
                        id="nf-vacancies"
                        type="text"
                        placeholder="e.g. 25,000+ / Various"
                        className={inputBase}
                        {...register("vacancies")}
                      />
                    </div>
                    <div>
                      <label htmlFor="nf-age" className={labelBase}>
                        Age Limit
                      </label>
                      <input
                        id="nf-age"
                        type="text"
                        placeholder="e.g. 17.5 – 21 years"
                        className={inputBase}
                        {...register("ageLimit")}
                      />
                    </div>
                    <div>
                      <label htmlFor="nf-salary" className={labelBase}>
                        Salary / Pay Scale
                      </label>
                      <input
                        id="nf-salary"
                        type="text"
                        placeholder="e.g. ₹30,000 – ₹40,000/mo"
                        className={inputBase}
                        {...register("salary")}
                      />
                    </div>
                    <div>
                      <label htmlFor="nf-location" className={labelBase}>
                        Location / Zone
                      </label>
                      <input
                        id="nf-location"
                        type="text"
                        placeholder="e.g. All India / Telangana"
                        className={inputBase}
                        {...register("location")}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="nf-fee" className={labelBase}>
                        Application Fee
                      </label>
                      <input
                        id="nf-fee"
                        type="text"
                        placeholder="e.g. ₹250 (Gen/OBC) | ₹0 (SC/ST)"
                        className={inputBase}
                        {...register("applicationFee")}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label htmlFor="nf-qualification" className={labelBase}>
                        Educational Qualification
                      </label>
                      <textarea
                        id="nf-qualification"
                        rows={2}
                        placeholder="e.g. 10th / 12th Pass (MPC with 60%+ marks) or Graduation in relevant stream"
                        className={inputBase}
                        {...register("qualification")}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label htmlFor="nf-selection" className={labelBase}>
                        Selection Process
                      </label>
                      <textarea
                        id="nf-selection"
                        rows={2}
                        placeholder="e.g. Online CEE Exam -> Physical Fitness Test -> Medical -> Document Verification"
                        className={inputBase}
                        {...register("selectionProcess")}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label htmlFor="nf-requirements" className={labelBase}>
                        Requirements Checklist (one item per line, max 25)
                      </label>
                      <textarea
                        id="nf-requirements"
                        rows={4}
                        placeholder={
                          "10th & 12th Marks Memo\nAadhaar Card / Valid ID Proof\nRecent passport-size photographs (6 copies)\nHeight min 166 cm & Chest 77 cm (+5 cm)"
                        }
                        className={inputBase}
                        {...register("requirementsText")}
                      />
                    </div>
                  </div>
                </section>

                {/* External Links */}
                <section className="space-y-4">
                  <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    4. PDF & Official Links
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="nf-pdf-url" className={labelBase}>
                        External PDF / Notification Link
                      </label>
                      <input
                        id="nf-pdf-url"
                        type="url"
                        placeholder="https://example.gov.in/notification.pdf"
                        className={inputBase}
                        {...register("pdfUrl")}
                      />
                      {errors.pdfUrl && (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.pdfUrl.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="nf-apply-url" className={labelBase}>
                        Official Website / Apply Link
                      </label>
                      <input
                        id="nf-apply-url"
                        type="url"
                        placeholder="https://joinindianarmy.nic.in"
                        className={inputBase}
                        {...register("applyUrl")}
                      />
                      {errors.applyUrl && (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.applyUrl.message}
                        </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* File Attachments (up to 3) */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                      5. Attached Files — Images or PDF (max {MAX_ATTACHMENTS})
                    </h3>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {attachments.length}/{MAX_ATTACHMENTS} attached
                    </span>
                  </div>

                  {uploadError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs text-destructive-soft-foreground"
                    >
                      <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  {remainingSlots > 0 && (
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 px-4 py-6 text-center transition hover:border-primary/60 hover:bg-muted/60">
                      <UploadCloud className="size-7 text-primary" />
                      <p className="mt-2 text-sm font-medium text-foreground">
                        Click to upload image or PDF
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        JPG, PNG, WebP, or PDF · Max 20 MB each · {remainingSlots}{" "}
                        slot{remainingSlots === 1 ? "" : "s"} left
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        multiple
                        className="sr-only"
                        onChange={(e) => void handleFilesSelected(e.target.files)}
                      />
                    </label>
                  )}

                  {/* Active uploads */}
                  {uploading.map((entry) => (
                    <div
                      key={entry.tempId}
                      className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5"
                    >
                      <LoaderCircle className="size-4 shrink-0 animate-spin text-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-foreground">
                            {entry.name}
                          </span>
                          <span className="shrink-0 text-muted-foreground">
                            {entry.progress}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${entry.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Uploaded attachments list */}
                  {attachments.length > 0 && (
                    <ul className="grid gap-2.5 sm:grid-cols-3">
                      {attachments.map((file) => {
                        const isPdf = file.contentType === "application/pdf";
                        return (
                          <li
                            key={file.id}
                            className="group relative overflow-hidden rounded-xl border border-border bg-card"
                          >
                            {isPdf ? (
                              <div className="flex h-28 flex-col items-center justify-center bg-secondary-soft px-3 text-center">
                                <FileText className="size-8 text-secondary" />
                                <span className="mt-1.5 text-[11px] font-semibold text-secondary-soft-foreground">
                                  PDF Document
                                </span>
                              </div>
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={file.url}
                                alt={file.name}
                                className="h-28 w-full bg-muted object-cover"
                              />
                            )}
                            <div className="flex items-center justify-between gap-2 p-2.5">
                              <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-foreground">
                                  {file.name}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {isPdf ? (
                                    <span className="inline-flex items-center gap-1">
                                      <FileText className="size-3" /> PDF
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1">
                                      <ImageIcon className="size-3" /> Image
                                    </span>
                                  )}{" "}
                                  · {formatBytes(file.size)}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                {isSafeHttpUrl(file.url) && (
                                  <a
                                    href={file.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Open ${file.name}`}
                                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                  >
                                    <ExternalLink className="size-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => removeAttachment(file.id)}
                                  aria-label={`Remove ${file.name}`}
                                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                {/* Visibility Toggles */}
                <section className="grid gap-3 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                      watchedShowInRibbon
                        ? "border-info-border bg-info-soft/60"
                        : "border-border bg-card hover:bg-muted/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 rounded border-input accent-primary"
                      {...register("showInRibbon")}
                    />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Show in navbar scrolling ribbon
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Scrolls across the top announcement bar when status is Active.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                      watchedIsPinned
                        ? "border-accent-border bg-accent-soft/60"
                        : "border-border bg-card hover:bg-muted/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 rounded border-input accent-primary"
                      {...register("isPinned")}
                    />
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        Pin to top
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Highlights and sorts this update ahead of older notifications.
                      </p>
                    </div>
                  </label>
                </section>
              </div>

              <div className="flex items-center justify-end gap-2.5 bg-muted/30 px-6 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || uploading.length > 0}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover disabled:opacity-60"
                >
                  {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
                  {editingItem ? "Save changes" : "Publish notification"}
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
          aria-labelledby="delete-notification-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h2
              id="delete-notification-title"
              className="text-lg font-bold text-foreground"
            >
              Delete notification?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {deleteTarget.title}
              </span>{" "}
              will be removed from the notifications page and navbar ribbon. This cannot be undone.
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
  accent?: "emerald" | "sky" | "amber";
}) {
  const dotClass =
    accent === "emerald"
      ? "bg-emerald-500"
      : accent === "sky"
        ? "bg-sky-500"
        : accent === "amber"
          ? "bg-amber-500"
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
