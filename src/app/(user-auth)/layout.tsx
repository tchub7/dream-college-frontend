import type { Metadata } from "next";
import { Inter, Mona_Sans, Spline_Sans_Mono } from "next/font/google";
import "@/app/globals.css";
import { cn } from "@/lib/utils";
import AppTheme from "@/provider/theme/AppTheme";
import { QueryProvider } from "@/provider/query/QueryProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const monaSans = Mona_Sans({
  subsets: ["latin"],
  variable: "--font-mona-sans",
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  variable: "--font-spline-sans-mono",
});

export const metadata: Metadata = {
  title: "Sign In | DREAM COLLEGE",
  description:
    "Sign in securely to the DREAM COLLEGE student and applicant portal.",
  icons: {
    icon: "/college-logo/favicon.png",
    shortcut: "/college-logo/favicon.png",
    apple: "/college-logo/favicon.png",
  },
};

export default function UserAuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        inter.variable,
        monaSans.variable,
        splineSansMono.variable,
        "h-full antialiased",
      )}
    >
      <body className="min-h-full bg-[#FAFAFA] font-sans text-zinc-900 antialiased dark:bg-[#09090B] dark:text-zinc-100">
        <AppTheme>
          <QueryProvider>{children}</QueryProvider>
        </AppTheme>
      </body>
    </html>
  );
}
