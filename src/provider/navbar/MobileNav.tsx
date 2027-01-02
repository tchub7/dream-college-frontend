"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Loader2, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "../theme/ThemeToggle";
import type { NavSubLinkItem } from "./nav.constants";

interface MobileNavLinkItem {
  name: string;
  href: string;
  children?: readonly NavSubLinkItem[];
}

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
        "border-nav-border/60 bg-surface/90 text-foreground inline-flex cursor-pointer items-center gap-1.5 rounded-full border py-0.5 pr-0.5 pl-3 shadow-sm transition-all",
        "hover:border-primary/40 hover:bg-surface active:scale-[0.97]",
        "focus-visible:ring-brand-gold focus-visible:ring-2 focus-visible:outline-none",
      )}
    >
      <span className="text-xs font-bold tracking-wide uppercase">
        {isOpen ? "close" : "more"}
      </span>
      <span
        className={cn(
          "relative inline-flex size-8 items-center justify-center rounded-full border border-white/15",
          "bg-brand-navy text-white",
          "shadow-[3px_3px_8px_rgba(15,36,77,0.22),inset_0_1px_0_rgba(255,255,255,0.12)]",
          "transition-all duration-300 ease-out",
          isOpen && "bg-brand-red",
        )}
      >
        <Menu
          className={cn(
            "absolute size-4.5 transition-all duration-300",
            isOpen
              ? "scale-0 rotate-90 opacity-0"
              : "scale-100 rotate-0 opacity-100",
          )}
          strokeWidth={2.2}
          aria-hidden="true"
        />
        <X
          className={cn(
            "absolute size-4.5 transition-all duration-300",
            isOpen
              ? "scale-100 rotate-0 opacity-100"
              : "scale-0 -rotate-90 opacity-0",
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
  navLinks: readonly MobileNavLinkItem[];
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
    <div
      ref={menuRef}
      id="mobile-nav-menu"
      role="menu"
      aria-label="More navigation links"
      aria-hidden={!isOpen}
      className={cn(
        "absolute top-full right-2 z-[70] mt-3 w-72 max-w-[calc(100vw-1rem)] origin-top-right transition-all duration-200 ease-out sm:right-[4.166667%] xl:hidden",
        isOpen
          ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
          : "pointer-events-none -translate-y-2 scale-95 opacity-0",
      )}
    >
      <div className="border-border bg-surface text-surface-foreground flex max-h-[calc(100dvh-8.5rem)] flex-col items-stretch space-y-1 overflow-y-auto overscroll-contain rounded-2xl border p-3.5 shadow-2xl">
        {navLinks.map((link, index) => {
          const isActive =
            pathname === link.href ||
            (link.href !== "/" && pathname.startsWith(`${link.href}/`));
          const hasChildren = Boolean(link.children?.length);
          const isExpanded = expandedGroup === link.href;

          if (!hasChildren) {
            return (
              <Link
                key={link.href}
                href={link.href}
                role="menuitem"
                tabIndex={isOpen ? 0 : -1}
                onClick={onClose}
                style={{ transitionDelay: isOpen ? `${index * 30}ms` : "0ms" }}
                className={cn(
                  "flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ease-out",
                  isOpen
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-1 opacity-0",
                  isActive
                    ? "bg-primary-soft text-primary-soft-foreground font-semibold"
                    : "text-foreground hover:bg-muted hover:text-primary",
                )}
              >
                {link.name}
              </Link>
            );
          }

          return (
            <div key={link.href} className="space-y-1">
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
                  "flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary-soft text-primary-soft-foreground font-semibold"
                    : "text-foreground hover:bg-muted hover:text-primary",
                )}
              >
                <span>{link.name}</span>
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform duration-200",
                    isExpanded && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>

              {isExpanded && (
                <div className="bg-surface-subtle space-y-0.5 rounded-xl p-1.5">
                  <Link
                    href={link.href}
                    role="menuitem"
                    onClick={onClose}
                    className="text-foreground hover:bg-muted block rounded-lg px-3 py-2 text-center text-xs font-semibold"
                  >
                    All {link.name} Tracks
                  </Link>
                  {link.children?.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      role="menuitem"
                      onClick={onClose}
                      className={cn(
                        "block rounded-lg px-3 py-2 text-center text-xs font-medium transition-colors",
                        pathname === child.href
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {child.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        <hr className="border-border/60 my-1.5 w-full" />

        <div className="flex w-full items-center justify-between px-3 py-1">
          <span className="text-muted-foreground text-sm font-medium">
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
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 mt-1.5 flex w-full cursor-pointer justify-center rounded-xl px-4 py-2.5 text-sm font-bold transition-all active:scale-95"
          >
            Logout
          </button>
        ) : (
          <Link
            href="/auth/login"
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            className="bg-primary text-primary-foreground hover:bg-primary/90 mt-1.5 flex w-full cursor-pointer justify-center rounded-xl px-4 py-2.5 text-sm font-bold transition-all active:scale-95"
          >
            Login
          </Link>
        )}
      </div>
    </div>
  );
}
