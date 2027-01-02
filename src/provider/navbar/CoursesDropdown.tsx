"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Anchor,
  ChevronsDown,
  Compass,
  GraduationCap,
  Plane,
  Shield,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "./nav.constants";

const COURSE_ICONS: Record<string, LucideIcon> = {
  "/career/army": Shield,
  "/career/navy": Anchor,
  "/career/airforce": Plane,
  "/career/neet-jee": GraduationCap,
};

const CAREER_LINK = NAV_LINKS.find((link) => link.href === "/career");
const CAREER_ITEMS = CAREER_LINK?.children ?? [];

interface CoursesDropdownProps {
  pathname: string;
  onOpen?: () => void;
  forceCloseToken?: number;
}

export function CoursesDropdown({
  pathname,
  onOpen,
  forceCloseToken = 0,
}: CoursesDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const prevPathnameRef = useRef(pathname);
  const prevCloseTokenRef = useRef(forceCloseToken);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      const timer = window.setTimeout(() => setIsOpen(false), 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [pathname]);

  useEffect(() => {
    if (prevCloseTokenRef.current !== forceCloseToken) {
      prevCloseTokenRef.current = forceCloseToken;
      const timer = window.setTimeout(() => setIsOpen(false), 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [forceCloseToken]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        wrapperRef.current &&
        target &&
        !wrapperRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) onOpen?.();
      return next;
    });
  };

  return (
    <div ref={wrapperRef} className="relative xl:hidden">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls="mobile-courses-menu"
        className={cn(
          "text-primary-foreground bg-primary hover:bg-primary-hover flex h-8 w-fit max-w-full cursor-pointer items-center justify-center gap-1 rounded-full px-2.5 text-[11px] font-bold tracking-wide whitespace-nowrap uppercase shadow-sm transition-all duration-200 active:scale-[0.96] sm:h-9 sm:px-3.5 sm:text-xs",
          "focus-visible:ring-brand-gold focus-visible:ring-2 focus-visible:outline-none",
          isOpen && "ring-brand-gold/70 ring-2",
        )}
      >
        <span>courses</span>
        <ChevronsDown
          size={13}
          strokeWidth={2.4}
          aria-hidden="true"
          className={cn(
            "shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:size-3.5",
            isOpen ? "rotate-180" : "rotate-0",
          )}
        />
      </button>

      {/* Dropdown panel that expands from and collapses back into the button */}
      <div
        id="mobile-courses-menu"
        role="menu"
        aria-label="Courses and Career Tracks"
        aria-hidden={!isOpen}
        className={cn(
          "absolute top-full left-0 z-[75] mt-2.5 w-64 max-w-[calc(100vw-1.5rem)] origin-top-left",
          "transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          isOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-3 scale-75 opacity-0",
        )}
      >
        <div className="border-border bg-surface/95 text-surface-foreground rounded-2xl border p-2 shadow-2xl backdrop-blur-xl">
          <Link
            href="/career"
            role="menuitem"
            tabIndex={isOpen ? 0 : -1}
            onClick={() => setIsOpen(false)}
            className={cn(
              "group flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold tracking-wide uppercase transition-colors",
              pathname === "/career"
                ? "bg-primary-soft text-primary-soft-foreground"
                : "text-foreground hover:bg-muted",
            )}
          >
            <span className="bg-primary/10 text-primary flex size-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 group-hover:rotate-45">
              <Compass size={14} aria-hidden="true" />
            </span>
            <span>All Career Tracks</span>
          </Link>

          <hr className="border-border/60 my-1.5" />

          <div className="space-y-0.5">
            {CAREER_ITEMS.map((item, idx) => {
              const Icon = COURSE_ICONS[item.href] ?? Compass;
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => setIsOpen(false)}
                  style={{
                    transitionDelay: isOpen ? `${(idx + 1) * 30}ms` : "0ms",
                  }}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-xl px-3 py-2 transition-all duration-200 ease-out active:scale-[0.98]",
                    isOpen
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-1.5 opacity-0",
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110",
                      active
                        ? "bg-white/15 text-white"
                        : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary",
                    )}
                  >
                    <Icon size={14} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-semibold">
                      {item.name}
                    </span>
                    {item.description && (
                      <span
                        className={cn(
                          "block truncate text-[10px]",
                          active
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground",
                        )}
                      >
                        {item.description}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
