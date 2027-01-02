import type { Metadata } from "next";
import "@/features/admin/admin.css";

export const metadata: Metadata = {
  title: "Admin sign in | Dream College",
  description: "Sign in to Dream College administration",
  icons: {
    icon: "/college-logo/favicon.png",
    shortcut: "/college-logo/favicon.png",
    apple: "/college-logo/favicon.png",
  },
};

export default function AuthRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
