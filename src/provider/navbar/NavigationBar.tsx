"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { authClient } from "@/auth/AuthClient";
import ThemeToggle from "../theme/ThemeToggle";
import { NAV_LINKS } from "./nav.constants";
import { useScrollVisibility } from "./useScrollVisibility";
import DreamLogo from "./NavBrandTab";
import { NavLinksGroup } from "./NavLinksGroup";
import { NavAuthAction } from "./NavAuthAction";
import { MobileNavButton, MobileNavMenu } from "./MobileNav";
import { CoursesDropdown } from "./CoursesDropdown";

import Link from "next/link";

function NavigationBar({ children }: { children?: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [coursesCloseToken, setCoursesCloseToken] = useState<number>(0);
  const [isMounted, setisMounted] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);

  const pathname = usePathname();
  const router = useRouter();

  const handleCloseMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const handleToggleMobile = useCallback(() => {
    setMobileOpen((prev) => {
      const next = !prev;
      if (next) setCoursesCloseToken((token) => token + 1);
      return next;
    });
  }, []);

  const isNavVisible = useScrollVisibility({ onHide: handleCloseMobile });

  useEffect(() => {
    const timer = setTimeout(() => {
      setisMounted(true);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const { data: session, isPending: isSessionLoading } =
    authClient.useSession();

  const isUserLoggedIn: boolean = Boolean(session?.user);

  const handleSignOut = async (): Promise<void> => {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      router.refresh();
    } catch (error: unknown) {
      // console.error('Sign out error:', error);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <nav
      className={cn(
        "fixed top-10 left-1/2 z-[60] mx-auto flex w-full -translate-x-1/2 flex-col items-center px-2 transition-all duration-700 ease-out",
        isNavVisible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-16 opacity-0",
      )}
    >
      <div className="absolute top-0 right-5 hidden w-10 items-center justify-center gap-2 xl:flex xl:flex-col">
        <ThemeToggle />
      </div>

      <div
        className={cn(
          // Layout
          "relative flex h-14 w-full flex-col items-center justify-start",
          "rounded-full sm:h-16 sm:w-11/12 md:h-18 xl:w-9/12 xl:min-w-280",

          // Light mode - Glassmorphism
          "border-nav-border/80 border",
          "bg-white/80 backdrop-blur-xl backdrop-saturate-150",
          "shadow-[0_8px_32px_rgba(15,36,77,0.30),inset_0_1px_0_rgba(255,255,255,0.95)]",

          // Dark mode - Deep Glassmorphism
          "dark:border-white/10",
          "dark:bg-slate-950/75",
          "dark:shadow-[0_8px_32px_rgba(255,255,255,0.05),inset_0_1px_0_rgba(255,255,255,0.06)]",
        )}
      >
        {/* Top Center Tab (LOGO AND TITLE) */}
        {/* Top Center Tab (LOGO AND TITLE) */}
        <div className="grid w-full flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 px-2.5 py-1 sm:gap-2 sm:px-5">
          {/* 1. Left Section */}
          <div className="flex min-w-0 w-full items-center justify-start">
            <section className="hidden w-full items-center justify-between xl:flex">
              <NavLinksGroup
                links={NAV_LINKS.slice(3)}
                pathname={pathname}
                // rotateChevronOnActive
              />
            </section>

            <CoursesDropdown
              pathname={pathname}
              onOpen={handleCloseMobile}
              forceCloseToken={coursesCloseToken}
            />
          </div>

          {/* 2. Center Brand Tab */}
          <Link href={"/"} className="flex shrink-0 items-center justify-center">
            <div className="flex w-fit items-center justify-center">
              {/* <NavBrandTab /> */}
              <DreamLogo
                width={180}
                height={42}
                className="w-28 sm:w-40 md:w-44"
              />
            </div>
          </Link>

          {/* 3. Right Section */}
          <section className="flex min-w-0 w-full items-center justify-end gap-1.5 sm:gap-2 lg:gap-5 xl:justify-evenly">
            <NavLinksGroup
              links={NAV_LINKS.slice(0, 3)}
              pathname={pathname}
              // rotateChevronOnActive
            />
            {/* Login / Logout */}
            <NavAuthAction
              isMounted={isMounted}
              isSessionLoading={isSessionLoading}
              isUserLoggedIn={isUserLoggedIn}
              isSigningOut={isSigningOut}
              onSignOut={handleSignOut}
            />
            {/* Mobile & Tablet Menu Trigger (synced with xl:flex desktop nav) */}
            <div className="shrink-0 xl:hidden">
              <MobileNavButton
                isOpen={mobileOpen}
                onToggle={handleToggleMobile}
              />
            </div>
          </section>
        </div>
        {/* Bottom Full Bar */}
        {/* <span className="border-border text-foreground relative z-10 flex h-full w-full items-center justify-center gap-2 border-t text-[10px] font-semibold uppercase sm:gap-6 sm:text-xs sm:tracking-widest md:text-sm">
          <span>JUNIOR COLLEGE</span>•<span>DEFENCE ACADEMY</span>•
          <span>JEE | NEET | IIT</span>
        </span> */}
      </div>

      <MobileNavMenu
        isOpen={mobileOpen}
        onClose={handleCloseMobile}
        navLinks={NAV_LINKS}
        pathname={pathname}
        isMounted={isMounted}
        isSessionLoading={isSessionLoading}
        isUserLoggedIn={isUserLoggedIn}
        onSignOut={handleSignOut}
      />
    </nav>
  );
}

export default NavigationBar;
