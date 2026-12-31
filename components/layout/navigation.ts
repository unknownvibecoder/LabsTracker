import { FileText, FlaskConical, LayoutDashboard, ListChecks, Settings, type LucideIcon } from "lucide-react";

interface NavItem {
  label: string;
  icon: LucideIcon;
  /** Có href khi trang đã làm xong. */
  href?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Kho Lab", icon: FlaskConical, href: "/labs" },
  { label: "Roadmap", icon: ListChecks },
  { label: "Write-up", icon: FileText },
  { label: "Cài đặt", icon: Settings, href: "/settings" },
];
