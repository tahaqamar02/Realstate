import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  Building2,
  Eye,
  Heart,
  CreditCard,
  TrendingUp,
  PlusCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrencyPKR, formatDatePK } from "@/lib/format";
import DashboardPageHeader from "@/components/shared/dashboard-page-header";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  href?: string;
}

function StatCard({ title, value, description, icon, href }: StatCardProps) {
  const content = (
    <div
      className={`rounded-xl border bg-white p-5 shadow-sm transition-all ${href ? "hover:shadow-md hover:-translate-y-0.5" : ""}`}
      style={{ borderColor: "#e5e7eb" }}
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ backgroundColor: "rgba(10,35,66,0.07)" }}
        >
          {icon}
        </div>
      </div>
      <p className="text-3xl font-bold" style={{ color: "#0A2342" }}>{value}</p>
      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2342]/30"
    >
      {content}
    </Link>
  );
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  const [activeListingsCount, viewsAggregate, savedByUsersCount, recentListings] = userId
    ? await prisma.$transaction([
        prisma.property.count({
          where: {
            userId,
            status: "ACTIVE",
          },
        }),
        prisma.property.aggregate({
          where: {
            userId,
            status: {
              not: "DELETED",
            },
          },
          _sum: {
            views: true,
          },
        }),
        prisma.favorite.count({
          where: {
            property: {
              userId,
            },
          },
        }),
        prisma.property.findMany({
          where: {
            userId,
            status: {
              not: "DELETED",
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 5,
          select: {
            id: true,
            title: true,
            city: true,
            status: true,
            price: true,
            createdAt: true,
          },
        }),
      ])
    : [0, { _sum: { views: 0 } }, 0, []];

  const totalViews = viewsAggregate._sum.views ?? 0;

  return (
    <div className="space-y-6">
      {/* Portfolio health banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-4"
        style={{ backgroundColor: "rgba(10,35,66,0.05)", border: "1px solid rgba(10,35,66,0.1)" }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#C9A84C" }}>Portfolio Health</p>
          <p className="text-sm font-medium text-gray-700">Active listings and buyer engagement are updated in real time.</p>
        </div>
        <Button size="sm" variant="outline" asChild style={{ borderColor: "#0A2342", color: "#0A2342" }}>
          <Link href="/dashboard/my-listings?sort=views">
            <TrendingUp className="mr-2 h-4 w-4" />
            Review Performance
          </Link>
        </Button>
      </div>

      <DashboardPageHeader
        title={`Welcome back, ${session?.user?.name?.split(" ")[0] ?? "User"}`}
        description="Track listing performance, lead activity, and account status."
        action={
          <Button asChild>
            <Link href="/post-property">
              <Building2 className="mr-2 h-4 w-4" />
              Post Property
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Active Listings"
          value={activeListingsCount}
          description="Currently visible on marketplace"
          icon={<Building2 className="h-4 w-4" style={{ color: "#C9A84C" }} />}
          href="/dashboard/my-listings?status=ACTIVE&sort=newest"
        />
        <StatCard
          title="Total Views"
          value={totalViews}
          description="Combined exposure across listings"
          icon={<Eye className="h-4 w-4" style={{ color: "#C9A84C" }} />}
          href="/dashboard/my-listings?sort=views"
        />
        <StatCard
          title="Saved by Users"
          value={savedByUsersCount}
          description="Buyer shortlist signals"
          icon={<Heart className="h-4 w-4" style={{ color: "#C9A84C" }} />}
          href="/dashboard/my-listings?status=ACTIVE&sort=views"
        />
        <StatCard
          title="Credits"
          value={session?.user?.credits ?? 0}
          description="Available balance for boosts"
          icon={<CreditCard className="h-4 w-4" style={{ color: "#C9A84C" }} />}
        />
      </div>

      {/* Recent activity & quick actions */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent listings */}
        <div className="rounded-xl border bg-white p-5 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
          <h3 className="mb-0.5 font-semibold" style={{ color: "#0A2342" }}>Recent Listings Activity</h3>
          <p className="mb-4 text-xs text-gray-400">Latest submissions and publication status</p>
          {recentListings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Building2 className="mb-3 h-10 w-10 text-gray-300" />
              <p className="text-sm text-gray-500">
                No listings yet. Post your first property to get started!
              </p>
              <Button
                variant="outline"
                className="mt-4"
                asChild
                style={{ borderColor: "#0A2342", color: "#0A2342" }}
              >
                <Link href="/post-property">Post Property</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentListings.map((listing) => (
                <div
                  key={listing.id}
                  className="flex items-start justify-between gap-3 rounded-lg p-3"
                  style={{ backgroundColor: "#F4F1EC" }}
                >
                  <div className="min-w-0">
                    <p className="line-clamp-1 text-sm font-medium" style={{ color: "#0A2342" }}>{listing.title}</p>
                    <p className="text-xs text-gray-400">
                      {listing.city} • {formatDatePK(listing.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-gray-400">{listing.status}</p>
                    <p className="text-sm font-semibold" style={{ color: "#C9A84C" }}>PKR {formatCurrencyPKR(listing.price)}</p>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full" asChild style={{ borderColor: "#0A2342", color: "#0A2342" }}>
                <Link href="/dashboard/my-listings">View All Listings</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="rounded-xl border bg-white p-5 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
          <h3 className="mb-0.5 font-semibold" style={{ color: "#0A2342" }}>Quick Actions</h3>
          <p className="mb-4 text-xs text-gray-400">Daily property workflow shortcuts</p>
          <div className="grid gap-2">
            <Button className="justify-start text-white" asChild style={{ backgroundColor: "#0A2342" }}>
              <Link href="/post-property">
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New Listing
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild style={{ borderColor: "#e5e7eb", color: "#374151" }}>
              <Link href="/dashboard/my-listings">
                <Eye className="mr-2 h-4 w-4" />
                View My Listings
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild style={{ borderColor: "#e5e7eb", color: "#374151" }}>
              <Link href="/dashboard/favorites">
                <Heart className="mr-2 h-4 w-4" />
                Saved Properties
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild style={{ borderColor: "#e5e7eb", color: "#374151" }}>
              <Link href="/dashboard/transactions">
                <CreditCard className="mr-2 h-4 w-4" />
                Transaction History
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Account status */}
      <div className="rounded-xl border bg-white p-5 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-semibold" style={{ color: "#0A2342" }}>Account Status</h3>
            <p className="text-xs text-gray-400">Your account details</p>
          </div>
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: "rgba(201,168,76,0.12)", color: "#8B6914" }}
          >
            {session?.user?.role ?? "USER"}
          </span>
        </div>
        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-lg p-3" style={{ backgroundColor: "#F4F1EC" }}>
            <p className="text-xs text-gray-400">Name</p>
            <p className="mt-0.5 font-medium" style={{ color: "#0A2342" }}>{session?.user?.name ?? "—"}</p>
          </div>
          <div className="rounded-lg p-3" style={{ backgroundColor: "#F4F1EC" }}>
            <p className="text-xs text-gray-400">Email</p>
            <p className="mt-0.5 font-medium" style={{ color: "#0A2342" }}>{session?.user?.email ?? "—"}</p>
          </div>
          <div className="rounded-lg p-3" style={{ backgroundColor: "#F4F1EC" }}>
            <p className="text-xs text-gray-400">Credits</p>
            <p className="mt-0.5 text-lg font-bold" style={{ color: "#C9A84C" }}>{session?.user?.credits ?? 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
