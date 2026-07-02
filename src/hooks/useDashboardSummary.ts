import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { supabase } from "@/lib/supabase";
import type { Client, DashboardSummary } from "@/types";

async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const startOfMonth = dayjs().startOf("month").format("YYYY-MM-DD");
  const startOfYear = dayjs().startOf("year").format("YYYY-MM-DD");

  const [
    { data: clients },
    { data: incomeAll },
    { data: expenseAll },
    { data: incomeMonth },
    { data: expenseMonth },
    { data: incomeYear },
    { data: expenseYear },
    { data: cashAccounts },
  ] = await Promise.all([
    supabase.from("clients").select("*, broker:brokers(name)"),
    supabase.from("income").select("amount"),
    supabase.from("expense").select("amount"),
    supabase.from("income").select("amount").gte("date", startOfMonth),
    supabase.from("expense").select("amount").gte("date", startOfMonth),
    supabase.from("income").select("amount").gte("date", startOfYear),
    supabase.from("expense").select("amount").gte("date", startOfYear),
    supabase.from("cash_accounts").select("current_balance"),
  ]);

  const clientList = (clients ?? []) as Client[];
  const sum = (rows: { amount: number }[] | null) => (rows ?? []).reduce((a, r) => a + r.amount, 0);

  const totalIncome = sum(incomeAll);
  const totalExpense = sum(expenseAll);
  const totalCash = (cashAccounts ?? []).reduce((a, c) => a + (c.current_balance ?? 0), 0);

  const activeClients = clientList.filter((c) => c.status === "active");
  const newThisMonth = clientList.filter((c) => dayjs(c.join_date).isAfter(startOfMonth));
  const stopped = clientList.filter((c) => c.status === "stopped");

  const brokerCounts = clientList.reduce<Record<string, number>>((acc, c) => {
    const name = c.broker?.name ?? "Lainnya";
    acc[name] = (acc[name] ?? 0) + 1;
    return acc;
  }, {});
  const topBroker =
    Object.entries(brokerCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const totalCapital = clientList.reduce((a, c) => a + c.start_balance, 0);
  const totalEquity = clientList.reduce((a, c) => a + c.current_balance, 0);
  const totalProfit = totalEquity - totalCapital;
  const avgGrowth =
    clientList.length > 0
      ? clientList.reduce((a, c) => a + (c.growth_percent ?? 0), 0) / clientList.length
      : 0;

  const sortedByGrowth = [...clientList].sort((a, b) => b.growth_percent - a.growth_percent);

  return {
    totalCash,
    totalIncome,
    totalExpense,
    profitThisMonth: sum(incomeMonth) - sum(expenseMonth),
    profitThisYear: sum(incomeYear) - sum(expenseYear),
    totalClients: clientList.length,
    activeClients: activeClients.length,
    newClientsThisMonth: newThisMonth.length,
    stoppedClients: stopped.length,
    topBroker,
    totalClientCapital: totalCapital,
    totalCurrentEquity: totalEquity,
    totalProfit,
    averageGrowth: avgGrowth,
    topGainerClient: sortedByGrowth[0] ?? null,
    topLoserClient: sortedByGrowth[sortedByGrowth.length - 1] ?? null,
  };
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: fetchDashboardSummary,
    staleTime: 60_000,
  });
}
