"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Anchor,
  ChevronDown,
  ChevronRight,
  Compass,
  GraduationCap,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  Palette,
  Plane,
  Shield,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "../theme/ThemeToggle";
import type { NavLinkItem } from "./nav.constants";

const SUBLINK_ICONS: Record<string, LucideIcon> = {
  "/career/army": Shield,
  "/career/navy": Anchor,
  "/career/airforce": Plane,
  "/career/neet-jee": GraduationCap,
};

interface MobileNavButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function MobileNavButton({ isOpen, onToggle }: MobileNavButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-controls="mobile-nav-menu"
      aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
      className={cn(
        "border-nav-border/60 bg-surface/90 text-foreground inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border py-0.5 pr-0.5 pl-2.5 shadow-sm transition-all duration-200 sm:h-9 sm:gap-1.5 sm:pl-3",
        "hover:border-primary/40 hover:bg-surface active:scale-[0.96]",
        "focus-visible:ring-brand-gold focus-visible:ring-2 focus-visible:outline-none",
      )}
    >
      <span className="text-[11px] font-bold tracking-wide whitespace-nowrap uppercase transition-opacity duration-200 sm:text-xs">
        {isOpen ? "close" : "more"}
      </span>
      <span
        className={cn(
          "relative inline-flex size-7 items-center justify-center rounded-full border border-white/15 sm:size-8",
          "bg-brand-navy text-white",
          "shadow-[3px_3px_8px_rgba(15,36,77,0.22),inset_0_1px_0_rgba(255,255,255,0.12)]",
          "transition-all duration-300 ease-out",
          isOpen && "bg-brand-red rotate-90",
        )}
      >
        <Menu
          className={cn(
            "absolute size-3.5 transition-all duration-300 sm:size-4",
            isOpen
              ? "scale-0 rotate-90 opacity-0"
              : "scale-100 rotate-0 opacity-100",
          )}
          strokeWidth={2.2}
          aria-hidden="true"
        />
        <X
          className={cn(
            "absolute size-3.5 transition-all duration-300 sm:size-4",
            isOpen
              ? "scale-100 -rotate-90 opacity-100"
              : "scale-0 rotate-90 opacity-0",
          )}
          strokeWidth={2.2}
          aria-hidden="true"
        />
      </span>
    </button>
  );
}

interface MobileNavMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: readonly NavLinkItem[];
  pathname: string;
  isMounted: boolean;
  isSessionLoading: boolean;
  isUserLoggedIn: boolean;
  onSignOut: () => Promise<void>;
}

export function MobileNavMenu({
  isOpen,
  onClose,
  navLinks,
  pathname,
  isMounted,
  isSessionLoading,
  isUserLoggedIn,
  onSignOut,
}: MobileNavMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const prevPathnameRef = useRef(pathname);
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      onClose();
      prevPathnameRef.current = pathname;
    }
  }, [pathname, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const handlePointerDownOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[aria-controls="mobile-nav-menu"]')) return;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        !target.closest("[data-radix-popper-content-wrapper]")
      ) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDownOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDownOutside);
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Subtle Backdrop Blur */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 top-24 z-[65] bg-slate-950/25 backdrop-blur-[2px] transition-opacity duration-200 xl:hidden",
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
      />

      <div
        ref={menuRef}
        id="mobile-nav-menu"
        role="menu"
        aria-label="More navigation links"
        aria-hidden={!isOpen}
        className={cn(
          "absolute top-full right-2 z-[70] mt-3 w-76 max-w-[calc(100vw-1rem)] origin-top-right xl:hidden sm:right-[4.166667%]",
          isOpen
            ? "pointer-events-auto mobile-nav-panel-open"
            : "pointer-events-none hidden",
        )}
      >
        <div className="border-border bg-surface/95 text-surface-foreground flex max-h-[calc(100dvh-8.5rem)] flex-col items-stretch space-y-1 overflow-y-auto overscroll-contain rounded-2xl border p-3 shadow-2xl backdrop-blur-xl">
          {navLinks.map((link, index) => {
            const Icon = link.icon;
            const isActive =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(`${link.href}/`));
            const hasChildren = Boolean(link.children?.length);
            const isExpanded = expandedGroup === link.href;
            const delayStyle = isOpen
              ? { animationDelay: `${index * 40}ms` }
              : undefined;

            if (!hasChildren) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  role="menuitem"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={onClose}
                  style={delayStyle}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ease-out active:scale-[0.98]",
                    isOpen && "mobile-nav-item-open",
                    isActive
                      ? "bg-primary-soft text-primary-soft-foreground font-semibold shadow-xs"
                      : "text-foreground hover:bg-muted hover:text-primary",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-xl transition-all duration-300",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary",
                    )}
                  >
                    <Icon
                      size={16}
                      strokeWidth={2}
                      className={cn(
                        "transition-transform duration-300 ease-out group-active:scale-90 motion-reduce:transform-none motion-reduce:transition-none",
                        link.iconAnimation,
                      )}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="flex-1 text-left">{link.name}</span>
                  <ChevronRight
                    size={15}
                    className={cn(
                      "shrink-0 transition-transform duration-200",
                      isActive
                        ? "text-primary translate-x-0.5"
                        : "text-muted-foreground/60 group-hover:translate-x-0.5 group-hover:text-primary",
                    )}
                    aria-hidden="true"
                  />
                </Link>
              );
            }

            return (
              <div
                key={link.href}
                style={delayStyle}
                className={cn("space-y-1", isOpen && "mobile-nav-item-open")}
              >
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedGroup((curr) =>
                      curr === link.href ? null : link.href,
                    )
                  }
                  className={cn(
                    "group flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 active:scale-[0.98]",
                    isActive
                      ? "bg-primary-soft text-primary-soft-foreground font-semibold shadow-xs"
                      : "text-foreground hover:bg-muted hover:text-primary",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-xl transition-all duration-300",
                      isActive || isExpanded
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary",
                    )}
                  >
                    <Icon
                      size={16}
                      strokeWidth={2}
                      className={cn(
                        "transition-transform duration-300 ease-out group-active:scale-90 motion-reduce:transform-none motion-reduce:transition-none",
                        link.iconAnimation,
                      )}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="flex-1 text-left">{link.name}</span>
                  <ChevronDown
                    size={16}
                    className={cn(
                      "text-muted-foreground shrink-0 transition-transform duration-300 ease-out",
                      isExpanded && "text-primary rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>

                {/* Smooth Grid Accordion */}
                <div
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                    isExpanded
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="bg-surface-subtle border-border/50 mt-0.5 ml-4 space-y-0.5 rounded-xl border p-1.5">
                      <Link
                        href={link.href}
                        role="menuitem"
                        tabIndex={isOpen && isExpanded ? 0 : -1}
                        onClick={onClose}
                        className={cn(
                          "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors",
                          pathname === link.href
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground hover:bg-muted",
                        )}
                      >
                        <Compass
                          size={14}
                          className="shrink-0 transition-transform duration-300 group-hover:rotate-45"
                          aria-hidden="true"
                        />
                        <span>All {link.name} Tracks</span>
                      </Link>
                      {link.children?.map((child) => {
                        const ChildIcon = SUBLINK_ICONS[child.href] ?? Compass;
                        const childActive = pathname === child.href;
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            role="menuitem"
                            tabIndex={isOpen && isExpanded ? 0 : -1}
                            onClick={onClose}
                            className={cn(
                              "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-200",
                              childActive
                                ? "bg-primary text-primary-foreground shadow-xs"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground",
                            )}
                          >
                            <ChildIcon
                              size={14}
                              className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                              aria-hidden="true"
                            />
                            <span className="truncate">{child.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <hr className="border-border/60 my-1.5 w-full" />

          <div className="flex w-full items-center justify-between px-3 py-1">
            <span className="text-muted-foreground inline-flex items-center gap-2.5 text-sm font-medium">
              <span className="bg-muted flex size-8 items-center justify-center rounded-xl">
                <Palette size={15} aria-hidden="true" />
              </span>
              Theme
            </span>
            <ThemeToggle />
          </div>

          {!isMounted || isSessionLoading ? (
            <div className="flex w-full items-center justify-center py-3">
              <Loader2 className="text-muted-foreground size-5 animate-spin" />
            </div>
          ) : isUserLoggedIn ? (
            <button
              type="button"
              tabIndex={isOpen ? 0 : -1}
              onClick={() => {
                onClose();
                void onSignOut();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 mt-1.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-xs transition-all duration-200 active:scale-[0.97]"
            >
              <LogOut size={16} aria-hidden="true" />
              Logout
            </button>
          ) : (
            <Link
              href="/auth/login"
              tabIndex={isOpen ? 0 : -1}
              onClick={onClose}
              className="bg-primary text-primary-foreground hover:bg-primary/90 mt-1.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-xs transition-all duration-200 active:scale-[0.97]"
            >
              <LogIn size={16} aria-hidden="true" />
              Login
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
