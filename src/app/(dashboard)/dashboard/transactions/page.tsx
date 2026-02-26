import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { CreditCard, TrendingUp, Wallet, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { formatCurrencyPKR, formatDatePK } from "@/lib/format";
import EmptyStateCard from "@/components/shared/empty-state-card";
import DashboardPageHeader from "@/components/shared/dashboard-page-header";

function statusVariant(status: string) {
  switch (status) {
    case "PAID":
      return "default" as const;
    case "PENDING":
      return "secondary" as const;
    case "FAILED":
    case "CANCELLED":
      return "destructive" as const;
    default:
      return "outline" as const;
  }
}

export default async function TransactionsPage() {
  const session = await getServerSession(authOptions);

  const transactions = await prisma.transaction.findMany({
    where: { userId: session?.user?.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-4"
        style={{ backgroundColor: "rgba(10,35,66,0.05)", border: "1px solid rgba(10,35,66,0.1)" }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#C9A84C" }}>Payment Ledger</p>
          <p className="text-sm font-medium text-gray-700">Track package purchases and account credits with transparent status updates.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <ShieldCheck className="h-4 w-4" style={{ color: "#C9A84C" }} />
          Secure transaction handling
        </div>
      </div>

      <DashboardPageHeader
        title="Transactions"
        description="Your payment and credit purchase history."
      />

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
          <p className="inline-flex items-center gap-2 text-xs text-gray-400">
            <Wallet className="h-4 w-4" style={{ color: "#C9A84C" }} />
            Total Transactions
          </p>
          <p className="mt-2 text-3xl font-bold" style={{ color: "#0A2342" }}>{transactions.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
          <p className="inline-flex items-center gap-2 text-xs text-gray-400">
            <CreditCard className="h-4 w-4" style={{ color: "#C9A84C" }} />
            Paid Records
          </p>
          <p className="mt-2 text-3xl font-bold" style={{ color: "#0A2342" }}>{transactions.filter((item) => item.status === "PAID").length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
          <p className="inline-flex items-center gap-2 text-xs text-gray-400">
            <TrendingUp className="h-4 w-4" style={{ color: "#C9A84C" }} />
            Recent Activity
          </p>
          <p className="mt-2 text-3xl font-bold" style={{ color: "#0A2342" }}>{transactions.slice(0, 7).length}</p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <EmptyStateCard
          icon={<CreditCard className="h-12 w-12 text-gray-300" />}
          title="No transactions yet"
          description="Your payment history will appear here."
        />
      ) : (
        <div className="rounded-xl border bg-white shadow-sm" style={{ borderColor: "#e5e7eb" }}>
          <div className="border-b px-5 py-4" style={{ borderColor: "#e5e7eb" }}>
            <h3 className="font-semibold" style={{ color: "#0A2342" }}>Transaction history</h3>
            <p className="text-xs text-gray-400">
              {transactions.length} transaction{transactions.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="divide-y p-4 space-y-0" style={{ borderColor: "#e5e7eb" }}>
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium" style={{ color: "#0A2342" }}>
                    {tx.packageType} Package
                  </p>
                  <p className="text-xs text-gray-400">
                    {tx.paymentMethod} &middot;{" "}
                    {formatDatePK(tx.createdAt, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold" style={{ color: "#C9A84C" }}>
                    PKR {formatCurrencyPKR(tx.amount)}
                  </span>
                  <Badge variant={statusVariant(tx.status)}>
                    {tx.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
