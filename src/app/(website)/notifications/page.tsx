import { Suspense } from "react";
import type { Metadata } from "next";
import { NotificationsClient } from "@/features/notifications/components/NotificationsClient";

export const metadata: Metadata = {
  title: "Job Notifications | Dream Defence Academy",
  description:
    "Latest Indian Army, Navy, Air Force, Defence, NEET/IIT-JEE, Police, and Government job notifications with dates, requirements, PDFs, and official apply links.",
};

function NotificationsSkeleton() {
  return (
    <main className="min-h-screen bg-surface px-4 pt-28 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl animate-pulse space-y-5">
        <div className="h-44 rounded-2xl bg-card ring-1 ring-border" />
        <div className="h-24 rounded-2xl bg-card ring-1 ring-border" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-44 rounded-2xl bg-card ring-1 ring-border" />
          <div className="h-44 rounded-2xl bg-card ring-1 ring-border" />
        </div>
      </div>
    </main>
  );
}

export default function NotificationsPage() {
  return (
    <Suspense fallback={<NotificationsSkeleton />}>
      <NotificationsClient />
    </Suspense>
  );
}
