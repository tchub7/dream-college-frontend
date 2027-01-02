"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { authClient } from "@/auth/AuthClient";
import {
  adminNavigationByLength,
  visibleAdminNavigation,
} from "@/features/admin/config/nav";
import { cn } from "@/features/admin/lib/cn";
import type { AdminSessionUser } from "@/features/admin/lib/server-session";
import { useAdminUiStore } from "@/features/admin/store/use-admin-ui-store";

export const AdminIdentityContext = createContext<AdminSessionUser | null>(null);

export function useAdminIdentity(): AdminSessionUser {
  const user = useContext(AdminIdentityContext);
  if (!user) throw new Error("Admin identity is unavailable.");
  return user;
}

function subscribeToNothing(): () => void {
  return () => {};
}

export function AdminShell({
  children,
  user: initialUser,
}: Readonly<{ children: React.ReactNode; user?: AdminSessionUser }>) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { data: session, isPending: sessionPending, error: sessionError } = authClient.useSession();
  const collapsed = useAdminUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useAdminUiStore((state) => state.toggleSidebar);
  const mobileOpen = useAdminUiStore((state) => state.mobileOpen);
  const setMobileOpen = useAdminUiStore((state) => state.setMobileOpen);
  const accessDenied = useAdminUiStore((state) => state.accessDenied);
  const resetTransient = useAdminUiStore((state) => state.resetTransient);
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const [signingOut, setSigningOut] = useState(false);

  const rawSessionUser = session?.user as
    | (NonNullable<typeof session>["user"] & { role?: string; isActive?: boolean })
    | undefined;

  const user = useMemo<AdminSessionUser | null>(() => {
    if (initialUser) return initialUser;
    if (!rawSessionUser) return null;
    return {
      id: rawSessionUser.id,
      name: rawSessionUser.name || "Administrator",
      email: rawSessionUser.email ?? null,
      role:
        rawSessionUser.role === "SUPER_ADMIN" ||
        rawSessionUser.role === "ADMIN"
          ? rawSessionUser.role
          : "USER",
      isActive: rawSessionUser.isActive ?? true,
    };
  }, [initialUser, rawSessionUser]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  useEffect(() => {
    if (initialUser || sessionPending || sessionError) return;
    if (!user) {
      router.replace("/admin/login?reason=session-missing");
    }
  }, [initialUser, sessionPending, sessionError, user, router]);

  async function signOut(): Promise<void> {
    setSigningOut(true);
    try {
      await authClient.signOut({ fetchOptions: { credentials: "include" } });
    } catch {
      // Still send the browser to the sign-in page when the auth service is unreachable.
    } finally {
      resetTransient();
      router.replace("/admin/login");
      router.refresh();
      setSigningOut(false);
    }
  }

  if (!initialUser && (!mounted || sessionPending)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
        <div className="flex flex-col items-center gap-3 text-center">
          <LoaderCircle className="size-7 animate-spin text-primary" aria-hidden="true" />
          <p className="text-sm font-medium text-muted-foreground">
            Verifying administrator session…
          </p>
        </div>
      </main>
    );
  }

  if (!initialUser && sessionError) {
    const errorStatus =
      "status" in sessionError && sessionError.status
        ? ` (HTTP ${String(sessionError.status)})`
        : "";
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12 text-foreground">
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center shadow-sm">
          <div className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300" aria-hidden="true">!</div>
          <h1 className="mt-5 text-xl font-semibold tracking-tight">Could not verify session{errorStatus}</h1>
          <p className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 font-mono text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            {sessionError.message || "The authentication service could not be reached."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
            >
              Retry
            </button>
            <Link
              href="/admin/login?reason=session-error"
              className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Go to sign in
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
        <div className="flex flex-col items-center gap-3 text-center">
          <LoaderCircle className="size-6 animate-spin text-primary" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Redirecting to admin sign in…</p>
          <Link href="/admin/login" className="text-xs font-semibold text-primary hover:underline">
            Click here if not redirected
          </Link>
        </div>
      </main>
    );
  }

  if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12 text-foreground">
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center shadow-sm">
          <div className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" aria-hidden="true">!</div>
          <h1 className="mt-5 text-xl font-semibold tracking-tight">Admin access required</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            You are signed in as <strong>{user.email ?? user.name}</strong> with role <strong>{user.role}</strong>. Only ADMIN or SUPER_ADMIN accounts can open this dashboard.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link href="/" className="inline-flex h-10 items-center rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted">
              Back to Home
            </Link>
            <button type="button" onClick={() => void signOut()} disabled={signingOut} className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60">
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!user.isActive) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12 text-foreground">
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center shadow-sm">
          <div className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300" aria-hidden="true">!</div>
          <h1 className="mt-5 text-xl font-semibold tracking-tight">Account access is paused</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">This administrator account is inactive. Contact a super administrator for help.</p>
          <button type="button" onClick={() => void signOut()} disabled={signingOut} className="mt-6 h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60">
            {signingOut ? "Signing out…" : "Sign in to another account"}
          </button>
        </section>
      </main>
    );
  }

  const items = visibleAdminNavigation(user.role);
  const activeItem = adminNavigationByLength.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/admin" && pathname.startsWith(`${item.href}/`)),
  );
  const pageTitle = activeItem?.label ?? "Administration";

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-border px-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </div>
        {!collapsed && (
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold">Dream College</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Administration</p>
          </div>
        )}
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="ml-auto rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden"
          aria-label="Close navigation"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === pathname || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-xl px-3 text-sm transition-colors",
                active
                  ? "bg-primary/10 font-medium text-primary dark:bg-primary/15"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
                collapsed && "justify-center px-0",
              )}
            >
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        <div className={cn("flex items-center gap-3 rounded-xl bg-muted/70 p-2.5", collapsed && "justify-center")}>
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-card text-xs font-semibold text-foreground ring-1 ring-border">
            {user.name.trim().slice(0, 1).toUpperCase() || "A"}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{user.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{user.email ?? user.role.replace("_", " ")}</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          disabled={signingOut}
          className={cn(
            "mt-2 flex h-9 w-full items-center gap-3 rounded-lg px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50",
            collapsed && "justify-center px-0",
          )}
        >
          <LogOut className="size-4" aria-hidden="true" />
          {!collapsed && (signingOut ? "Signing out…" : "Sign out")}
        </button>
        <button
          type="button"
          onClick={toggleSidebar}
          className="mt-1 hidden h-9 w-full items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:flex"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </button>
      </div>
    </div>
  );

  if (accessDenied) {
    return (
      <AdminIdentityContext.Provider value={user}>
        <main className="flex min-h-screen items-center justify-center px-5 py-12">
          <section className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center shadow-sm">
            <div className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"><ShieldCheck className="size-5" /></div>
            <h1 className="mt-5 text-xl font-semibold tracking-tight">Access denied</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Your account cannot perform this action or is no longer active. Contact a super administrator if you need access.</p>
            <button type="button" onClick={() => void signOut()} disabled={signingOut} className="mt-6 h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60">{signingOut ? "Signing out…" : "Sign out"}</button>
          </section>
        </main>
      </AdminIdentityContext.Provider>
    );
  }

  return (
    <AdminIdentityContext.Provider value={user}>
      <div className="min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden border-r border-border bg-card transition-[width] duration-200 lg:block",
          collapsed ? "w-[76px]" : "w-64",
        )}
      >
        {sidebar}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-slate-950/40" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />
          <aside className="relative h-full w-[min(84vw,280px)] border-r border-border bg-card shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className={cn("min-h-screen transition-[margin] duration-200", collapsed ? "lg:ml-[76px]" : "lg:ml-64")}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{pageTitle}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Admin workspace / {pageTitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground sm:inline-flex">
              {user.role.replace("_", " ")}
            </span>
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={mounted && resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              {mounted && resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
      </div>
    </AdminIdentityContext.Provider>
  );
}
