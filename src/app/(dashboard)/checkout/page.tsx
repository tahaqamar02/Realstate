import { CreditCard, Zap, Star, Crown } from "lucide-react";
import EmptyStateCard from "@/components/shared/empty-state-card";
import DashboardPageHeader from "@/components/shared/dashboard-page-header";

const plans = [
  {
    icon: <Zap className="h-6 w-6" />,
    name: "Starter",
    credits: 500,
    desc: "Best for occasional boosts and new sellers.",
    highlight: false,
  },
  {
    icon: <Star className="h-6 w-6" />,
    name: "Growth",
    credits: 1500,
    desc: "Most popular for active sellers with multiple listings.",
    highlight: true,
  },
  {
    icon: <Crown className="h-6 w-6" />,
    name: "Pro",
    credits: 4000,
    desc: "Maximum promotion flexibility for agencies and power users.",
    highlight: false,
  },
];

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-4"
        style={{ backgroundColor: "rgba(10,35,66,0.05)", border: "1px solid rgba(10,35,66,0.1)" }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#C9A84C" }}>Boost Visibility</p>
          <p className="text-sm font-medium text-gray-700">Buy credits to promote listings and increase buyer reach.</p>
        </div>
        <CreditCard className="h-5 w-5" style={{ color: "#C9A84C" }} />
      </div>

      <DashboardPageHeader
        title="Buy Credits"
        description="Purchase credits to boost your property listings."
      />

      {/* Pricing grid */}
      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className="relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition-all hover:shadow-md"
            style={{
              borderColor: plan.highlight ? "#C9A84C" : "#e5e7eb",
              borderWidth: plan.highlight ? 2 : 1,
            }}
          >
            {plan.highlight && (
              <span
                className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-bold"
                style={{ backgroundColor: "#C9A84C", color: "#0A2342" }}
              >
                Most Popular
              </span>
            )}
            <div
              className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl"
              style={{
                backgroundColor: plan.highlight ? "rgba(201,168,76,0.15)" : "rgba(10,35,66,0.07)",
                color: plan.highlight ? "#C9A84C" : "#0A2342",
              }}
            >
              {plan.icon}
            </div>
            <h3 className="text-lg font-bold" style={{ color: "#0A2342" }}>{plan.name}</h3>
            <p className="mt-1 text-xs text-gray-400">{plan.desc}</p>
            <p
              className="mt-5 text-3xl font-extrabold"
              style={{ color: plan.highlight ? "#C9A84C" : "#0A2342" }}
            >
              {plan.credits.toLocaleString()}
              <span className="ml-1 text-sm font-normal text-gray-400">credits</span>
            </p>
            <button
              disabled
              className="mt-5 h-11 w-full rounded-lg text-sm font-semibold transition disabled:opacity-50"
              style={
                plan.highlight
                  ? { backgroundColor: "#C9A84C", color: "#0A2342" }
                  : { backgroundColor: "#0A2342", color: "white" }
              }
            >
              Select Package
            </button>
          </div>
        ))}
      </div>

      {/* Payment coming soon */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
        <h3 className="mb-0.5 font-semibold" style={{ color: "#0A2342" }}>Payment Integration Status</h3>
        <p className="mb-4 text-xs text-gray-400">
          Choose a package now; online payments will be enabled in the next release.
        </p>
        <EmptyStateCard
          icon={<CreditCard className="h-12 w-12 text-gray-300" />}
          description="Payment integration (Easypaisa, card, bank transfer) coming soon."
          wrapInCard={false}
        />
      </div>
    </div>
  );
}
