import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: { value: string; positive: boolean };
  isLoading?: boolean;
}

export function StatCard({ label, value, icon: Icon, trend, isLoading }: StatCardProps) {
  if (isLoading) {
    return (
      <div className="card p-5">
        <div className="skeleton mb-3 h-4 w-24 rounded-md" />
        <div className="skeleton h-7 w-32 rounded-md" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card p-5 transition-shadow hover:shadow-soft-lg"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-neutral-500">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-50 text-accent dark:bg-accent/10">
          <Icon size={16} />
        </div>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              "text-xs font-medium",
              trend.positive ? "text-emerald-600" : "text-red-500"
            )}
          >
            {trend.value}
          </span>
        )}
      </div>
    </motion.div>
  );
}
