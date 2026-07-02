import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  Wallet,
  Landmark,
  ArrowDownCircle,
  ArrowUpCircle,
  FileBarChart,
  Download,
  UserCog,
  Settings,
} from "lucide-react";
import type { UserRole } from "@/types";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles?: UserRole[]; // undefined = semua role bisa akses
  children?: NavItem[];
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Client EA", path: "/clients", icon: Users },
  {
    label: "Keuangan",
    path: "/finance",
    icon: Wallet,
    children: [
      { label: "Kas", path: "/finance/kas", icon: Landmark },
      { label: "Pemasukan", path: "/finance/pemasukan", icon: ArrowDownCircle },
      { label: "Pengeluaran", path: "/finance/pengeluaran", icon: ArrowUpCircle },
    ],
  },
  { label: "Laporan", path: "/reports", icon: FileBarChart },
  { label: "Export", path: "/export", icon: Download },
  { label: "User Management", path: "/users", icon: UserCog, roles: ["owner", "admin"] },
  { label: "Setting", path: "/settings", icon: Settings },
];
