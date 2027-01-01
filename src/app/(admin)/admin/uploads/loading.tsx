export default function UploadsLoading() {
  return (
    <div className="space-y-6" aria-label="Loading media library">
      <div className="space-y-3"><div className="h-3 w-32 animate-pulse rounded bg-muted" /><div className="h-8 w-56 animate-pulse rounded bg-muted" /><div className="h-4 w-72 max-w-full animate-pulse rounded bg-muted" /></div>
      <div className="h-56 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><div className="h-64 animate-pulse rounded-2xl bg-muted" /><div className="h-64 animate-pulse rounded-2xl bg-muted" /><div className="h-64 animate-pulse rounded-2xl bg-muted" /></div>
    </div>
  );
}
