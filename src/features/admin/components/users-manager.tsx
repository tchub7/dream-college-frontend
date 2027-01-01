"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  LoaderCircle,
  Plus,
  Search,
  Shield,
  UserRound,
  UserRoundCheck,
  UserRoundX,
  X,
} from "lucide-react";
import { AdminApiError, adminApi } from "@/features/admin/lib/api-client";
import { createUserSchema, type AdminRole, type AdminUser, type CreateUserInput } from "@/features/admin/lib/types";
import { useAdminIdentity } from "@/features/admin/components/admin-shell";

type RowAction =
  | { kind: "role"; user: AdminUser; role: AdminRole }
  | { kind: "active"; user: AdminUser; isActive: boolean };

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function DialogFrame({
  title,
  description,
  onClose,
  children,
}: Readonly<{ title: string; description?: string; onClose: () => void; children: React.ReactNode }>) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="admin-dialog-title" className="relative my-auto w-full max-w-lg rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-6">
        <button type="button" onClick={onClose} aria-label="Close dialog" className="absolute right-4 top-4 rounded-lg p-2 text-muted-foreground hover:bg-muted">
          <X className="size-4" />
        </button>
        <h2 id="admin-dialog-title" className="pr-10 text-lg font-semibold tracking-tight">{title}</h2>
        {description && <p className="mt-1.5 pr-8 text-sm text-muted-foreground">{description}</p>}
        <div className="mt-5">{children}</div>
      </section>
    </div>
  );
}

function RoleBadge({ role }: Readonly<{ role: AdminRole }>) {
  const tone = role === "SUPER_ADMIN"
    ? "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300"
    : role === "ADMIN"
      ? "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300"
      : "border-border bg-muted/70 text-muted-foreground";
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium ${tone}`}>{role.replace("_", " ")}</span>;
}

function subscribeToNothing(): () => void {
  return () => {};
}

function getCreateQueryFlag(): boolean {
  return new URLSearchParams(window.location.search).get("create") === "1";
}

function getServerCreateQueryFlag(): boolean {
  return false;
}

export function UsersManager() {
  const identity = useAdminIdentity();
  const canAssignSuperAdmin = identity.role === "SUPER_ADMIN";
  const openFromQuery = useSyncExternalStore(
    subscribeToNothing,
    getCreateQueryFlag,
    getServerCreateQueryFlag,
  );
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [dismissedQueryCreate, setDismissedQueryCreate] = useState(false);
  const [detailUser, setDetailUser] = useState<AdminUser | null>(null);
  const [rowAction, setRowAction] = useState<RowAction | null>(null);
  const [savingAction, setSavingAction] = useState(false);
  const showCreateDialog = createOpen || (openFromQuery && !dismissedQueryCreate);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await adminApi.listUsers({
        page,
        pageSize: 10,
        search: search.trim() || undefined,
        role: roleFilter || undefined,
        isActive: activeFilter === "true" ? true : activeFilter === "false" ? false : undefined,
      });
      setUsers(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (reason: unknown) {
      setError(reason instanceof AdminApiError ? reason.message : "Could not load users right now.");
    } finally {
      setLoading(false);
    }
  }, [activeFilter, page, roleFilter, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadUsers(); }, search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadUsers, search]);

  function closeCreateDialog(): void {
    setCreateOpen(false);
    setDismissedQueryCreate(true);
    if (window.location.search) window.history.replaceState(null, "", "/admin/users");
  }

  async function confirmRowAction(): Promise<void> {
    if (!rowAction) return;
    setSavingAction(true);
    try {
      const patch = rowAction.kind === "role"
        ? { role: rowAction.role }
        : { isActive: rowAction.isActive };
      const updated = await adminApi.updateUser(rowAction.user.id, patch);
      setUsers((current) => current.map((user) => user.id === updated.id ? updated : user));
      setRowAction(null);
    } catch (reason: unknown) {
      setError(reason instanceof AdminApiError ? reason.message : "Could not update this user.");
      setRowAction(null);
    } finally {
      setSavingAction(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Access and accounts</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Users</h1>
          <p className="mt-2 text-sm text-muted-foreground">Search accounts, review access, and manage account status.</p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-3.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus className="size-4" /> Create user
        </button>
      </section>

      {error && (
        <div role="alert" className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{error}</p>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss error"><X className="size-4" /></button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="relative min-w-0 flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search name, email, or mobile" aria-label="Search users" className="h-10 w-full rounded-xl border border-input bg-background pr-3 pl-9 text-sm outline-none focus:border-ring focus:ring-4 focus:ring-ring/10" />
          </div>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Filter by role" value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-ring">
              <option value="">All roles</option><option value="USER">User</option><option value="ADMIN">Admin</option><option value="SUPER_ADMIN">Super admin</option>
            </select>
            <select aria-label="Filter by status" value={activeFilter} onChange={(event) => { setActiveFilter(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-ring">
              <option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-190 text-left text-sm">
            <thead className="bg-muted/60 text-xs text-muted-foreground">
              <tr><th className="px-5 py-3 font-medium">User</th><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Created</th><th className="px-5 py-3 text-right font-medium">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                [0, 1, 2, 3, 4].map((item) => <tr key={item}><td colSpan={5} className="px-5 py-2"><div className="h-11 animate-pulse rounded-lg bg-muted" /></td></tr>)
              ) : users.length ? users.map((user) => {
                const isSelf = user.id === identity.id;
                const isProtectedSuperAdmin = user.role === "SUPER_ADMIN" && !canAssignSuperAdmin;
                return (
                  <tr key={user.id} className="hover:bg-muted/30">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"><UserRound className="size-4" /></span>
                        <div className="min-w-0"><p className="truncate font-medium">{user.name || "Unnamed user"}{isSelf && <span className="ml-2 text-[10px] font-normal text-muted-foreground">You</span>}</p><p className="mt-0.5 truncate text-xs text-muted-foreground">{user.email ?? user.mobile ?? "No contact details"}</p></div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5"><RoleBadge role={user.role} /></td>
                    <td className="px-4 py-3.5"><span className={user.isActive ? "rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300" : "rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground"}>{user.isActive ? "Active" : "Inactive"}</span></td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">{formatDate(user.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => setDetailUser(user)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground" title="View user details"><Eye className="size-3.5" /><span className="sr-only">View</span></button>
                        <button type="button" disabled={isSelf || isProtectedSuperAdmin} onClick={() => setRowAction({ kind: "role", user, role: user.role })} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40" title={isSelf ? "You cannot change your own role" : isProtectedSuperAdmin ? "Only a super administrator can manage this account" : "Change role"}><Shield className="size-3.5" /><span className="sr-only">Change role</span></button>
                        <button type="button" disabled={isSelf || isProtectedSuperAdmin} onClick={() => setRowAction({ kind: "active", user, isActive: !user.isActive })} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40" title={isSelf ? "You cannot change your own status" : isProtectedSuperAdmin ? "Only a super administrator can manage this account" : user.isActive ? "Deactivate user" : "Activate user"}>{user.isActive ? <UserRoundX className="size-3.5" /> : <UserRoundCheck className="size-3.5" />}<span className="sr-only">{user.isActive ? "Deactivate" : "Activate"}</span></button>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr><td colSpan={5} className="px-5 py-14 text-center">
                  <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground"><UserRound className="size-5" /></div>
                  <p className="mt-3 text-sm font-medium">No users found</p><p className="mt-1 text-xs text-muted-foreground">Try another search or clear the filters.</p>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p>{total.toLocaleString()} account{total === 1 ? "" : "s"}</p>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span>Page {Math.max(1, page)} of {Math.max(1, totalPages)}</span>
            <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} aria-label="Previous page" className="flex size-8 items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-40"><ChevronLeft className="size-4" /></button>
            <button type="button" disabled={!totalPages || page >= totalPages || loading} onClick={() => setPage((value) => value + 1)} aria-label="Next page" className="flex size-8 items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-40"><ChevronRight className="size-4" /></button>
          </div>
        </div>
      </section>

      {showCreateDialog && <CreateUserDialog canAssignSuperAdmin={canAssignSuperAdmin} onClose={closeCreateDialog} onCreated={(user) => { closeCreateDialog(); setUsers((current) => page === 1 ? [user, ...current].slice(0, 10) : current); setTotal((value) => value + 1); void loadUsers(); }} />}
      {detailUser && <UserDetailsDialog user={detailUser} onClose={() => setDetailUser(null)} />}
      {rowAction && (
        <ConfirmUserActionDialog action={rowAction} canAssignSuperAdmin={canAssignSuperAdmin} pending={savingAction} onClose={() => setRowAction(null)} onChangeRole={(role) => { if (rowAction.kind === "role") setRowAction({ ...rowAction, role }); }} onConfirm={() => void confirmRowAction()} />
      )}
    </div>
  );
}

function CreateUserDialog({
  canAssignSuperAdmin,
  onClose,
  onCreated,
}: Readonly<{ canAssignSuperAdmin: boolean; onClose: () => void; onCreated: (user: AdminUser) => void }>) {
  const [values, setValues] = useState<CreateUserInput>({ name: "", email: "", password: "", role: "USER", mobile: "" });
  const [fieldErrors, setFieldErrors] = useState<Readonly<Record<string, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    const parsed = createUserSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0] ?? "form"), issue.message])));
      return;
    }
    if (!canAssignSuperAdmin && parsed.data.role === "SUPER_ADMIN") {
      setError("Only a super administrator can assign the super admin role.");
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      onCreated(await adminApi.createUser(parsed.data));
    } catch (reason: unknown) {
      if (reason instanceof AdminApiError) {
        setFieldErrors(reason.fieldErrors);
        setError(Object.keys(reason.fieldErrors).length ? null : reason.message);
      } else {
        setError("Could not create this account right now.");
      }
    } finally {
      setPending(false);
    }
  }

  const fieldClass = "h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-4 focus:ring-ring/10";
  return (
    <DialogFrame title="Create account" description="Add a user or administrator to Dream College." onClose={onClose}>
      <form onSubmit={(event) => void submit(event)} className="space-y-4">
        <label className="block space-y-1.5 text-xs font-medium">Name
          <input autoFocus value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} className={fieldClass} autoComplete="name" />
          {fieldErrors.name && <span className="block text-xs font-normal text-red-700">{fieldErrors.name}</span>}
        </label>
        <label className="block space-y-1.5 text-xs font-medium">Email
          <input type="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} className={fieldClass} autoComplete="email" />
          {fieldErrors.email && <span className="block text-xs font-normal text-red-700">{fieldErrors.email}</span>}
        </label>
        <label className="block space-y-1.5 text-xs font-medium">Temporary password
          <input type="password" value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} className={fieldClass} autoComplete="new-password" />
          {fieldErrors.password && <span className="block text-xs font-normal text-red-700">{fieldErrors.password}</span>}
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5 text-xs font-medium">Mobile <span className="font-normal text-muted-foreground">(optional)</span>
            <input type="tel" value={values.mobile} onChange={(event) => setValues({ ...values, mobile: event.target.value })} className={fieldClass} autoComplete="tel" placeholder="+91…" />
            {fieldErrors.mobile && <span className="block text-xs font-normal text-red-700">{fieldErrors.mobile}</span>}
          </label>
          <label className="block space-y-1.5 text-xs font-medium">Role
            <select value={values.role} onChange={(event) => setValues({ ...values, role: event.target.value as AdminRole })} className={fieldClass}>
              <option value="USER">User</option><option value="ADMIN">Admin</option>{canAssignSuperAdmin && <option value="SUPER_ADMIN">Super admin</option>}
            </select>
          </label>
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-xs text-red-800 dark:bg-red-950/40 dark:text-red-200">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <button type="button" onClick={onClose} className="h-9 rounded-lg border border-border px-3.5 text-xs font-medium hover:bg-muted">Cancel</button>
          <button type="submit" disabled={pending} className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground disabled:opacity-60">{pending && <LoaderCircle className="size-3.5 animate-spin" />}Create account</button>
        </div>
      </form>
    </DialogFrame>
  );
}

function UserDetailsDialog({ user, onClose }: Readonly<{ user: AdminUser; onClose: () => void }>) {
  const details = [
    ["Name", user.name || "—"], ["Email", user.email ?? "—"], ["Mobile", user.mobile ?? "—"],
    ["Role", user.role.replace("_", " ")], ["Status", user.isActive ? "Active" : "Inactive"],
    ["Email verified", user.emailVerified ? "Yes" : "No"], ["Mobile verified", user.mobileVerified ? "Yes" : "No"],
    ["Created", formatDate(user.createdAt)], ["Updated", formatDate(user.updatedAt)],
  ] as const;
  return (
    <DialogFrame title="User details" description={`Account ID ${user.id}`} onClose={onClose}>
      <dl className="divide-y divide-border rounded-xl border border-border px-3.5">
        {details.map(([label, value]) => <div key={label} className="flex items-start justify-between gap-4 py-3 text-xs"><dt className="text-muted-foreground">{label}</dt><dd className="max-w-[65%] text-right font-medium break-all">{value}</dd></div>)}
      </dl>
      <div className="mt-4 flex justify-end"><button type="button" onClick={onClose} className="h-9 rounded-lg bg-muted px-3.5 text-xs font-medium hover:opacity-80">Close</button></div>
    </DialogFrame>
  );
}

function ConfirmUserActionDialog({
  action,
  canAssignSuperAdmin,
  pending,
  onClose,
  onChangeRole,
  onConfirm,
}: Readonly<{
  action: RowAction;
  canAssignSuperAdmin: boolean;
  pending: boolean;
  onClose: () => void;
  onChangeRole: (role: AdminRole) => void;
  onConfirm: () => void;
}>) {
  const isRoleAction = action.kind === "role";
  const nextRole = isRoleAction ? action.role : null;
  const title = isRoleAction ? "Change user role" : action.isActive ? "Activate user" : "Deactivate user";
  const details = isRoleAction
    ? `Set ${action.user.name || "this user"} to ${nextRole?.replace("_", " ")}.`
    : action.isActive
      ? `Restore access for ${action.user.name || "this user"}?`
      : `Remove access for ${action.user.name || "this user"}? They will no longer be able to use their account.`;
  return (
    <DialogFrame title={title} description={details} onClose={onClose}>
      {isRoleAction && (
        <label className="block space-y-1.5 text-xs font-medium">New role
          <select value={action.role} onChange={(event) => onChangeRole(event.target.value as AdminRole)} className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-ring">
            <option value="USER">User</option><option value="ADMIN">Admin</option>{canAssignSuperAdmin && <option value="SUPER_ADMIN">Super admin</option>}
          </select>
        </label>
      )}
      <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
        <button type="button" disabled={pending} onClick={onClose} className="h-9 rounded-lg border border-border px-3.5 text-xs font-medium hover:bg-muted">Cancel</button>
        <button type="button" disabled={pending} onClick={onConfirm} className={action.kind === "active" && !action.isActive ? "inline-flex h-9 items-center gap-2 rounded-lg bg-red-700 px-3.5 text-xs font-semibold text-white disabled:opacity-60" : "inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground disabled:opacity-60"}>
          {pending && <LoaderCircle className="size-3.5 animate-spin" />}{isRoleAction ? "Save role" : action.isActive ? "Activate account" : "Deactivate account"}
        </button>
      </div>
    </DialogFrame>
  );
}
