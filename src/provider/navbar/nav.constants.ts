import {
  House,
  Bell,
  Info,
  Images,
  BriefcaseBusiness,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export const SCROLL_CONFIG = {
  /** Minimum px scroll delta before toggling visibility (frequency) */
  frequency: 40,
  /** Always show navbar when scrollY is within this px from top */
  topOffset: 120,
  /**
   * - false (default): scroll down hides navbar, scroll up shows navbar.
   * - true: scroll up hides navbar, scroll down shows navbar.
   */
  reverseDirection: false,
} as const;

export interface NavSubLinkItem {
  name: string;
  href: string;
  description?: string;
}

export interface NavLinkItem {
  name: string;
  href: string;
  icon: LucideIcon;
  iconAnimation: string;
  children?: readonly NavSubLinkItem[];
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  {
    name: "Home",
    href: "/",
    icon: House,
    iconAnimation: "group-hover:-translate-y-1",
  },
  {
    name: "Notifications",
    href: "/notifications",
    icon: Bell,
    iconAnimation: "group-hover:animate-[nav-bell-ring_500ms_ease-in-out]",
  },
  {
    name: "About",
    href: "/about",
    icon: Info,
    iconAnimation: "group-hover:rotate-12 group-hover:scale-110",
  },
  {
    name: "Gallery",
    href: "/gallery",
    icon: Images,
    iconAnimation: "group-hover:-rotate-6 group-hover:scale-110",
  },
  {
    name: "Career",
    href: "/career",
    icon: BriefcaseBusiness,
    iconAnimation: "group-hover:-translate-y-1 group-hover:scale-105",
    children: [
      {
        name: "Indian Army",
        href: "/career/army",
        description: "NDA, TES, Agniveer, CDS & MNS",
      },
      {
        name: "Indian Navy",
        href: "/career/navy",
        description: "NDA Naval, SSR, MR & Coast Guard",
      },
      {
        name: "Indian Air Force",
        href: "/career/airforce",
        description: "NDA AF, Agniveer Vayu & AFCAT",
      },
      {
        name: "NEET & IIT-JEE",
        href: "/career/neet-jee",
        description: "Integrated Inter + TG-EAPCET",
      },
    ],
  },
  {
    name: "Profile",
    href: "/profile",
    icon: UserRound,
    iconAnimation: "group-hover:scale-110 group-hover:-translate-y-0.5",
  },
];
