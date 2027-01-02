import { NotificationsClient } from "@/features/notifications/components/NotificationsClient";
import { Suspense } from "react";

export default function NotificationContent() {
  return (
    <Suspense fallback={null}>
      <NotificationsClient />
    </Suspense>
  );
}
