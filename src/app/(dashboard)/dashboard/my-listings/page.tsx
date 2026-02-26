import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { Building2, PlusCircle, Eye, CalendarDays, SlidersHorizontal } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildPageLink, getParamValue, parsePageParam, type SearchParamsRecord } from "@/lib/query-params";
import PaginationControls from "@/components/shared/pagination-controls";
import EmptyStateCard from "@/components/shared/empty-state-card";
import FilterFormActions from "@/components/shared/filter-form-actions";
import LabeledSelectField from "@/components/shared/labeled-select-field";
import DashboardPageHeader from "@/components/shared/dashboard-page-header";
import ResultsSummary from "@/components/shared/results-summary";
import PropertyCardImage from "@/components/shared/property-card-image";
import { formatCurrencyPKR, formatDatePK } from "@/lib/format";
import {
  isListingsStatusOption,
  isMyListingsSortOption,
  listingsStatusLabelMap,
  listingsStatusSelectOptions,
  myListingsSortLabelMap,
  myListingsSortSelectOptions,
  type ListingsStatusOption,
  type MyListingsSortOption,
} from "@/lib/dashboard-filters";

const PAGE_SIZE = 9;

export default async function MyListingsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? "";
  const params = await searchParams;
  const sortParam = getParamValue(params.sort);
  const statusParam = getParamValue(params.status);
  const pageParam = getParamValue(params.page);

  const sort: MyListingsSortOption = sortParam && isMyListingsSortOption(sortParam) ? sortParam : "newest";
  const status: ListingsStatusOption = statusParam && isListingsStatusOption(statusParam) ? statusParam : "ALL";
  const page = parsePageParam(pageParam);
  const skip = (page - 1) * PAGE_SIZE;

  const baseWhere = {
    userId,
  };

  const where = {
    ...baseWhere,
    ...(status !== "ALL" ? { status } : {}),
  };

  const orderBy =
    sort === "views"
      ? { views: "desc" as const }
      : sort === "price_desc"
        ? { price: "desc" as const }
        : sort === "price_asc"
          ? { price: "asc" as const }
          : { createdAt: "desc" as const };

  const [statusCounts, listings] = await prisma.$transaction([
    prisma.property.groupBy({
      by: ["status"],
      where: baseWhere,
      orderBy: { status: "asc" },
      _count: { _all: true },
    }),
    prisma.property.findMany({
      where,
      orderBy,
      skip,
      take: PAGE_SIZE,
      include: {
        images: { take: 1 },
      },
    }),
  ]);

  const getStatusCount = (item: (typeof statusCounts)[number]) => {
    if (item._count === true) {
      return 0;
    }

    return item._count?._all ?? 0;
  };

  const statusCountMap = statusCounts.reduce<Record<string, number>>((accumulator, item) => {
    accumulator[item.status] = getStatusCount(item);
    return accumulator;
  }, {});

  const allCount = statusCounts.reduce((sum, item) => sum + getStatusCount(item), 0);
  const activeCount = statusCountMap.ACTIVE ?? 0;
  const draftCount = statusCountMap.DRAFT ?? 0;
  const inactiveCount = statusCountMap.INACTIVE ?? 0;
  const pendingCount = statusCountMap.PENDING ?? 0;
  const totalCount = status === "ALL" ? allCount : (statusCountMap[status] ?? 0);

  const totalPages = Math.max(Math.ceil(totalCount / PAGE_SIZE), 1);
  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  const hasAnyListings = allCount > 0;
  const isFilteredEmpty = hasAnyListings && totalCount === 0;
  const isOutOfRangePage = totalCount > 0 && listings.length === 0;
  const statusChips: Array<{ value: ListingsStatusOption; label: string; count: number }> = [
    { value: "ALL", label: "All", count: allCount },
    { value: "ACTIVE", label: "Active", count: activeCount },
    { value: "DRAFT", label: "Draft", count: draftCount },
    { value: "INACTIVE", label: "Inactive", count: inactiveCount },
    { value: "PENDING", label: "Pending", count: pendingCount },
  ];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-4"
        style={{ backgroundColor: "rgba(10,35,66,0.05)", border: "1px solid rgba(10,35,66,0.1)" }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#C9A84C" }}>Listing Operations</p>
          <p className="text-sm font-medium text-gray-700">Manage statuses, monitor views, and keep your portfolio updated.</p>
        </div>
        <Link
          href="/post-property"
          className="inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition hover:opacity-90"
          style={{ backgroundColor: "#0A2342" }}
        >
          <PlusCircle className="h-4 w-4" />
          Add new listing
        </Link>
      </div>

      <DashboardPageHeader
        title="My Listings"
        description="Manage all your property listings."
        action={
          <Link
            href="/post-property"
            className="inline-flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition hover:opacity-90"
            style={{ backgroundColor: "#0A2342" }}
          >
            <PlusCircle className="h-4 w-4" />
            Post Property
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        {statusChips.map((chip) => (
          <Link
            key={chip.value}
            href={`/dashboard/my-listings?status=${chip.value}&sort=${sort}&page=1`}
            className="inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold transition"
            style={
              status === chip.value
                ? { backgroundColor: "#0A2342", color: "white" }
                : { backgroundColor: "white", border: "1px solid #e5e7eb", color: "#374151" }
            }
          >
            {chip.label} ({chip.count})
          </Link>
        ))}
      </div>

      <form method="GET" className="grid gap-3 rounded-xl border bg-white p-4 shadow-sm sm:grid-cols-4" style={{ borderColor: "#e5e7eb" }}>
        <div className="sm:col-span-4">
          <p className="inline-flex items-center gap-2 text-xs text-gray-400">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter and sort your listing inventory
          </p>
        </div>

        <LabeledSelectField
          id="status"
          name="status"
          label="Status"
          defaultValue={status}
          className="space-y-1 sm:col-span-2"
          options={listingsStatusSelectOptions}
        />

        <LabeledSelectField
          id="sort"
          name="sort"
          label="Sort By"
          defaultValue={sort}
          className="space-y-1 sm:col-span-2"
          options={myListingsSortSelectOptions}
        />

        <FilterFormActions className="flex gap-2 sm:col-span-4" resetHref="/dashboard/my-listings" />
      </form>

      <p className="text-xs text-muted-foreground">
        Active filters: status {listingsStatusLabelMap[status]}, sort {myListingsSortLabelMap[sort]}, page {page}
      </p>

      {listings.length === 0 ? (
        !hasAnyListings ? (
          <EmptyStateCard
            icon={<Building2 className="h-12 w-12 text-muted-foreground/50" />}
            title="No listings yet"
            description="Start by posting your first property."
            actionLabel="Post Property"
            actionHref="/post-property"
          />
        ) : isFilteredEmpty ? (
          <EmptyStateCard
            icon={<Building2 className="h-12 w-12 text-muted-foreground/50" />}
            title="No listings match current filters"
            description="Try changing status or sorting to see your listings."
            actionLabel="Clear Filters"
            actionHref="/dashboard/my-listings?status=ALL&sort=newest&page=1"
            actionVariant="outline"
          />
        ) : isOutOfRangePage ? (
          <EmptyStateCard
            icon={<Building2 className="h-12 w-12 text-muted-foreground/50" />}
            title="No listings on this page"
            description="Move back to the first page for available results."
            actionLabel="Go to first page"
            actionHref={buildPageLink(params, 1, "/dashboard/my-listings")}
            actionVariant="outline"
          />
        ) : null
      ) : (
        <div className="space-y-4">
          <ResultsSummary skip={skip} shownCount={listings.length} totalCount={totalCount} itemLabel="listings" />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <div key={listing.id} className="overflow-hidden rounded-xl border bg-white shadow-sm" style={{ borderColor: "#e5e7eb" }}>
                <PropertyCardImage
                  imageUrl={listing.images[0]?.imageUrl}
                  alt={listing.title}
                  containerClassName="relative h-44 bg-gray-100"
                  fallback={<Building2 className="h-8 w-8 text-gray-300" />}
                >
                  <span
                    className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-semibold"
                    style={{ backgroundColor: "rgba(10,35,66,0.85)", color: "white" }}
                  >
                    {listing.status}
                  </span>
                </PropertyCardImage>
                <div className="p-4">
                  <p className="line-clamp-1 font-semibold" style={{ color: "#0A2342" }}>{listing.title}</p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {listing.city} &middot; {listing.purpose} &middot;{" "}
                    <span style={{ color: "#C9A84C", fontWeight: 600 }}>PKR {formatCurrencyPKR(listing.price)}</span>
                  </p>
                  <div
                    className="mt-3 flex items-center justify-between rounded-lg px-3 py-2 text-xs text-gray-400"
                    style={{ backgroundColor: "#F4F1EC" }}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      {listing.views} views
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDatePK(listing.createdAt)}
                    </span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Link
                      href={`/dashboard/my-listings/${listing.id}`}
                      className="flex flex-1 items-center justify-center rounded-lg border py-2 text-xs font-semibold transition hover:bg-gray-50"
                      style={{ borderColor: "#0A2342", color: "#0A2342" }}
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/search/${listing.id}`}
                      className="flex flex-1 items-center justify-center rounded-lg py-2 text-xs font-semibold text-white transition hover:opacity-90"
                      style={{ backgroundColor: "#0A2342" }}
                    >
                      View
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 ? (
            <PaginationControls
              page={page}
              totalPages={totalPages}
              hasPrev={hasPrev}
              hasNext={hasNext}
              prevHref={buildPageLink(params, page - 1, "/dashboard/my-listings")}
              nextHref={buildPageLink(params, page + 1, "/dashboard/my-listings")}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
