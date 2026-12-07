import {
  LayoutDashboard,
  ScanSearch,
  Briefcase,
  KanbanSquare,
  ListChecks,
  Code2,
  FileText,
  Wrench,
  UserRound,
  CreditCard,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  /** Shown on the dashboard home as a module card. */
  card: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  {
    title: "Dashboard",
    description: "Your prep at a glance.",
    href: "/dashboard",
    icon: LayoutDashboard,
    card: false,
  },
  {
    title: "ATS Analyzer",
    description: "Score your resume against a JD and get 3 tailored STAR bullets.",
    href: "/dashboard/ats",
    icon: ScanSearch,
    card: true,
  },
  {
    title: "Job Feed",
    description: "Fresher and intern roles synced every 12 hours from four sources.",
    href: "/dashboard/jobs",
    icon: Briefcase,
    card: true,
  },
  {
    title: "Application Tracker",
    description: "Drag-and-drop kanban from Saved to Offer.",
    href: "/dashboard/tracker",
    icon: KanbanSquare,
    card: true,
  },
  {
    title: "Quiz Arena",
    description: "Timed 20-minute OA practice across five placement tracks.",
    href: "/dashboard/quizzes",
    icon: ListChecks,
    card: true,
  },
  {
    title: "DSA Practice",
    description: "Solve in the built-in editor against test cases, with a spaced-repetition revision queue.",
    href: "/dashboard/dsa",
    icon: Code2,
    card: true,
  },
  {
    title: "Resume Builder",
    description: "Single-column, selectable-text PDF resumes that ATS can parse.",
    href: "/dashboard/builder",
    icon: FileText,
    card: true,
  },
  {
    title: "Career Toolkit",
    description: "Cold email, referral and HR answer templates plus a CGPA checker.",
    href: "/dashboard/toolkit",
    icon: Wrench,
    card: true,
  },
  {
    title: "Portfolio",
    description: "Your public proof-of-prep page to share on LinkedIn.",
    href: "/dashboard/settings",
    icon: UserRound,
    card: true,
  },
  {
    title: "Billing",
    description: "Pro passes, days left and scan credits.",
    href: "/dashboard/billing",
    icon: CreditCard,
    card: false,
  },
];
