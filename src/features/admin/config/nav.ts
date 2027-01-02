import type { LucideIcon } from "lucide-react";
import { Bell, Files, Images, LayoutDashboard, PhoneIncoming, Users } from "lucide-react";
import type { AdminRole } from "@/features/admin/lib/types";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  allowedRoles: readonly AdminRole[];
};

const staffRoles: readonly AdminRole[] = ["ADMIN", "SUPER_ADMIN"];

export const adminNavigation: readonly AdminNavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, allowedRoles: staffRoles },
  { label: "Leads", href: "/admin/leads", icon: PhoneIncoming, allowedRoles: staffRoles },
  { label: "Notifications", href: "/admin/notifications", icon: Bell, allowedRoles: staffRoles },
  { label: "Gallery", href: "/admin/gallery", icon: Images, allowedRoles: staffRoles },
  { label: "Users", href: "/admin/users", icon: Users, allowedRoles: staffRoles },
  { label: "Media library", href: "/admin/uploads", icon: Files, allowedRoles: staffRoles },
];

export const adminNavigationByLength: readonly AdminNavItem[] = [
  ...adminNavigation,
].sort((a, b) => b.href.length - a.href.length);

export function visibleAdminNavigation(role: AdminRole): readonly AdminNavItem[] {
  return adminNavigation.filter((item) => item.allowedRoles.includes(role));
}
