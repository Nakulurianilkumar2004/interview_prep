import {
  LayoutDashboard,
  ScanSearch,
  Code2,
  FileText,
  Mic,
  Calculator,
  Building2,
  CircleUser,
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
  /** Sidebar group. */
  section?: "account";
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
    title: "Mock Interview",
    description: "Practise interviews aloud and get scored feedback on each answer.",
    href: "/dashboard/interview",
    icon: Mic,
    card: true,
  },
  {
    title: "Aptitude Tests",
    description: "Timed quantitative, reasoning and verbal practice with explanations.",
    href: "/dashboard/aptitude",
    icon: Calculator,
    card: true,
  },
  {
    title: "Company Prep",
    description: "Rounds, coding practice and interviews for TCS, Infosys, Zoho and more.",
    href: "/dashboard/companies",
    icon: Building2,
    card: true,
  },
  {
    title: "My profile",
    description: "Your details and password.",
    href: "/dashboard/profile",
    icon: CircleUser,
    card: false,
    section: "account",
  },
  {
    title: "Billing",
    description: "Pro passes, days left and scan credits.",
    href: "/dashboard/billing",
    icon: CreditCard,
    card: false,
    section: "account",
  },
];
