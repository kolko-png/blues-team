import dayjs from "dayjs";
import "dayjs/locale/id";

dayjs.locale("id");

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value ?? 0);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value ?? 0);
}

export function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${(value ?? 0).toFixed(2)}%`;
}

export function formatDate(date: string | Date, pattern = "DD MMM YYYY"): string {
  return dayjs(date).format(pattern);
}

export function formatDateTime(date: string | Date): string {
  return dayjs(date).format("DD MMM YYYY, HH:mm");
}

export function relativeTime(date: string | Date): string {
  return dayjs(date).fromNow?.() ?? formatDate(date);
}
