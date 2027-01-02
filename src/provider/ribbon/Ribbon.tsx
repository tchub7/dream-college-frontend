"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";

import { cn } from "@/lib/utils";
import { useRibbonNotifications } from "@/features/notifications/hooks/use-notifications-queries";
import RibbonWrapper from "./RibbonWrapper";
import ThemeToggle from "../theme/ThemeToggle";
import { RibbonMessages } from "./JobNotification";

interface RibbonProps {
  className?: string;
}

type RibbonEntry = {
  key: string;
  href: string;
  message: string;
};

export default function Ribbon({ className }: RibbonProps) {
  const [isPressed, setIsPressed] = React.useState(false);
  const { data: liveNotifications } = useRibbonNotifications();

  const entries: RibbonEntry[] = React.useMemo(() => {
    if (liveNotifications && liveNotifications.length > 0) {
      return liveNotifications.map((item) => ({
        key: item.id,
        href: `/notifications?id=${encodeURIComponent(item.slug)}`,
        message: item.summary,
      }));
    }
    return RibbonMessages.map((item) => ({
      key: item.id,
      href: `/notifications?id=${encodeURIComponent(item.id)}`,
      message: item.message,
    }));
  }, [liveNotifications]);

  return (
    <header
      onPointerDown={() => setIsPressed(true)}
      onPointerUp={() => setIsPressed(false)}
      onPointerCancel={() => setIsPressed(false)}
      onPointerLeave={() => setIsPressed(false)}
      className={cn(
        "fixed inset-x-0 z-100 flex h-7 items-center overflow-hidden",
        "from-brand-navy-mid via-nav-bar to-brand-navy-deep text-nav-bar-foreground bg-linear-120 text-xs",
        "transition-all duration-300 ease-out starting:translate-x-4 starting:opacity-0",
        "focus-within:brightness-95 hover:brightness-95 active:brightness-95",
        isPressed && "brightness-100 saturate-125",
        className,
      )}
      role="region"
      aria-label="Announcement Ribbon"
    >
      <div className="relative flex h-full w-full items-center">
        <RibbonWrapper>
          {[...entries, ...entries].map((item, index) => {
            const isDuplicate = index >= entries.length;

            return (
              <div
                key={`${item.key}-${index}`}
                aria-hidden={isDuplicate || undefined}
                className="font-mona flex h-full shrink-0 items-center justify-center px-6 font-normal tracking-wider whitespace-nowrap select-none"
              >
                <ChevronRight
                  size={15}
                  className="mr-1.5 mb-0.5 shrink-0 rounded-full bg-red-500 text-white"
                />
                <span>{item.message}</span>
                <Link
                  href={item.href}
                  tabIndex={isDuplicate ? -1 : undefined}
                  className="text-success hover:text-success-soft-foreground active:text-success-soft-foreground ml-2 flex items-center justify-center gap-1 rounded-2xl px-1 py-0.5 font-medium transition-colors hover:underline"
                >
                  <ExternalLink size={12} className="mb-0.5 text-white" />
                  View details
                </Link>
              </div>
            );
          })}
        </RibbonWrapper>

        <ThemeToggle className="scale-95 px-2" />
      </div>
    </header>
  );
}
