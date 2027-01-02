import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ThemeProvider } from "next-themes";
import "@/features/admin/admin.css";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { getAdminSession } from "@/features/admin/lib/server-session";
import { QueryProvider } from "@/provider/query/QueryProvider";

export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin | Dream College", template: "%s | Dream College Admin" },
  description: "Dream College administration",
  icons: {
    icon: "/college-logo/favicon.png",
    shortcut: "/college-logo/favicon.png",
    apple: "/college-logo/favicon.png",
  },
};

export default async function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getAdminSession();

  if (!user) redirect("/admin/login");
  if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") redirect("/");

  if (!user.isActive) {
    return (
      <html lang="en">
        <body className="min-h-screen bg-background text-foreground">
          <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300" aria-hidden="true">!</div>
            <h1 className="text-2xl font-semibold tracking-tight">Account access is paused</h1>
            <p className="mt-3 text-sm text-muted-foreground">This administrator account is inactive. Contact a super administrator for help.</p>
            <a href="/admin/login" className="mt-6 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium hover:bg-muted">Sign in to another account</a>
          </main>
        </body>
      </html>
    );
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <QueryProvider>
            <AdminShell user={user}>{children}</AdminShell>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}