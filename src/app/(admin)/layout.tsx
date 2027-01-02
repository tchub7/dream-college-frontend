import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import "@/features/admin/admin.css";
import { AdminShell } from "@/features/admin/components/admin-shell";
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

export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <QueryProvider>
            <AdminShell>{children}</AdminShell>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
