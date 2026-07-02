import { Wallet, TrendingUp, TrendingDown, Users, UserPlus, UserMinus, Activity } from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { useDashboardSummary } from "@/hooks/useDashboardSummary";
import { formatCurrency, formatNumber, formatPercent } from "@/utils/formatters";

export default function DashboardPage() {
  const { data, isLoading } = useDashboardSummary();

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-neutral-500">Ringkasan performa perusahaan hari ini</p>
      </div>

      {/* Ringkasan Keuangan */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Ringkasan Keuangan
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Total Kas" value={formatCurrency(data?.totalCash ?? 0)} icon={Wallet} isLoading={isLoading} />
          <StatCard label="Total Pemasukan" value={formatCurrency(data?.totalIncome ?? 0)} icon={TrendingUp} isLoading={isLoading} />
          <StatCard label="Total Pengeluaran" value={formatCurrency(data?.totalExpense ?? 0)} icon={TrendingDown} isLoading={isLoading} />
          <StatCard label="Profit Bulan Ini" value={formatCurrency(data?.profitThisMonth ?? 0)} icon={Activity} isLoading={isLoading} />
          <StatCard label="Profit Tahun Ini" value={formatCurrency(data?.profitThisYear ?? 0)} icon={Activity} isLoading={isLoading} />
        </div>
      </section>

      {/* Statistik Client */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Statistik Client
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Total Client" value={formatNumber(data?.totalClients ?? 0)} icon={Users} isLoading={isLoading} />
          <StatCard label="Client Aktif" value={formatNumber(data?.activeClients ?? 0)} icon={Users} isLoading={isLoading} />
          <StatCard label="Client Baru Bulan Ini" value={formatNumber(data?.newClientsThisMonth ?? 0)} icon={UserPlus} isLoading={isLoading} />
          <StatCard label="Client Berhenti" value={formatNumber(data?.stoppedClients ?? 0)} icon={UserMinus} isLoading={isLoading} />
          <StatCard label="Broker Terbanyak" value={data?.topBroker ?? "-"} icon={Users} isLoading={isLoading} />
        </div>
      </section>

      {/* Statistik Trading */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Statistik Trading
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Total Modal Client" value={formatCurrency(data?.totalClientCapital ?? 0)} icon={Wallet} isLoading={isLoading} />
          <StatCard label="Total Equity Saat Ini" value={formatCurrency(data?.totalCurrentEquity ?? 0)} icon={Wallet} isLoading={isLoading} />
          <StatCard label="Total Profit" value={formatCurrency(data?.totalProfit ?? 0)} icon={TrendingUp} isLoading={isLoading} />
          <StatCard label="Average Growth" value={formatPercent(data?.averageGrowth ?? 0)} icon={Activity} isLoading={isLoading} />
          <StatCard
            label="Client Profit Terbesar"
            value={data?.topGainerClient?.name ?? "-"}
            icon={TrendingUp}
            trend={
              data?.topGainerClient
                ? { value: formatPercent(data.topGainerClient.growth_percent), positive: true }
                : undefined
            }
            isLoading={isLoading}
          />
          <StatCard
            label="Client Profit Terkecil"
            value={data?.topLoserClient?.name ?? "-"}
            icon={TrendingDown}
            trend={
              data?.topLoserClient
                ? { value: formatPercent(data.topLoserClient.growth_percent), positive: false }
                : undefined
            }
            isLoading={isLoading}
          />
        </div>
      </section>

      {/* Placeholder grafik - akan diisi Recharts di tahap berikutnya (grafik pemasukan,
          pengeluaran, pertumbuhan client, pertumbuhan balance, broker terbanyak) */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Grafik Analitik
        </h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="card flex h-72 items-center justify-center text-sm text-neutral-400">
            Grafik Pemasukan &amp; Pengeluaran Bulanan (Tahap berikutnya)
          </div>
          <div className="card flex h-72 items-center justify-center text-sm text-neutral-400">
            Grafik Pertumbuhan Client &amp; Balance (Tahap berikutnya)
          </div>
        </div>
      </section>
    </div>
  );
}
