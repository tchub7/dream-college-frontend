"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavLinkItem } from "./nav.constants";

interface NavLinksGroupProps {
  links: readonly NavLinkItem[];
  pathname: string;
}

export function NavLinksGroup({ links, pathname }: NavLinksGroupProps) {
  const [openMenuHref, setOpenMenuHref] = useState<string | null>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMenuEnter = (href: string) => {
    clearCloseTimer();
    setOpenMenuHref(href);
  };

  const handleMenuLeave = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenuHref(null);
      closeTimerRef.current = null;
    }, 160);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!openMenuHref) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenuHref(null);
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (groupRef.current && target && !groupRef.current.contains(target)) {
        setOpenMenuHref(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [openMenuHref]);

  return (
    <div
      ref={groupRef}
      className="relative z-20 hidden h-full flex-1 items-center justify-center gap-1.5 xl:flex"
    >
      {links.map((link) => {
        const isActive =
          pathname === link.href ||
          (link.href !== "/" && pathname.startsWith(`${link.href}/`));
        const Icon = link.icon;
        const hasChildren = Boolean(link.children?.length);
        const isOpen = openMenuHref === link.href;

        if (!hasChildren) {
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center gap-1.5 rounded-full px-2.5 py-1.5",
                "font-sans text-xs font-semibold tracking-wider whitespace-nowrap uppercase",
                "transition-colors duration-200 ease-out",
                "focus-visible:ring-ring outline-none focus-visible:ring-2",
                "active:scale-[0.97]",
                isActive
                  ? "bg-nav-active text-brand-navy shadow-sm"
                  : "text-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon
                size={15}
                strokeWidth={2}
                className={cn(
                  "shrink-0 transition-transform duration-300 ease-out",
                  link.iconAnimation,
                  "group-active:scale-75",
                  "motion-reduce:transform-none motion-reduce:transition-none",
                )}
              />
              <span>{link.name}</span>
            </Link>
          );
        }

        return (
          <div
            key={link.href}
            className="relative"
            onMouseEnter={() => handleMenuEnter(link.href)}
            onMouseLeave={handleMenuLeave}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-haspopup="menu"
              onClick={() => {
                clearCloseTimer();
                setOpenMenuHref((current) =>
                  current === link.href ? null : link.href,
                );
              }}
              className={cn(
                "group flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5",
                "font-sans text-xs font-semibold tracking-wider whitespace-nowrap uppercase",
                "transition-colors duration-200 ease-out",
                "focus-visible:ring-ring outline-none focus-visible:ring-2",
                isActive
                  ? "bg-nav-active text-brand-navy shadow-sm"
                  : "text-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon
                size={15}
                strokeWidth={2}
                className={cn(
                  "shrink-0 transition-transform duration-300 ease-out",
                  link.iconAnimation,
                )}
              />
              <span>{link.name}</span>
              <ChevronDown
                size={13}
                className={cn(
                  "transition-transform duration-200",
                  isOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            {isOpen && (
              <div
                onMouseEnter={() => handleMenuEnter(link.href)}
                onMouseLeave={handleMenuLeave}
                className="absolute top-full left-1/2 z-[75] w-68 -translate-x-1/2 pt-2.5"
              >
                <div
                  role="menu"
                  aria-label={`${link.name} tracks`}
                  className="border-border bg-popover text-popover-foreground rounded-2xl border p-2 shadow-2xl"
                >
                  <Link
                    href={link.href}
                    role="menuitem"
                    onClick={() => setOpenMenuHref(null)}
                    className="hover:bg-muted block rounded-xl px-3 py-2 text-xs font-bold tracking-wide uppercase transition-colors"
                  >
                    All {link.name} Tracks
                  </Link>
                  <hr className="border-border/60 my-1" />
                  {link.children?.map((child) => {
                    const childActive = pathname === child.href;
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        role="menuitem"
                        onClick={() => setOpenMenuHref(null)}
                        className={cn(
                          "block rounded-xl px-3 py-2 transition-colors",
                          childActive
                            ? "bg-primary-soft text-primary-soft-foreground"
                            : "hover:bg-muted text-foreground",
                        )}
                      >
                        <span className="block text-xs font-semibold">
                          {child.name}
                        </span>
                        {child.description && (
                          <span className="text-muted-foreground block text-[11px]">
                            {child.description}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
