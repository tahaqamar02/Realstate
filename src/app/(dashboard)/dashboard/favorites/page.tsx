import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { Heart, Building2, BookmarkCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FavoriteToggleButton } from "@/features/properties/components/favorite-toggle-button";
import { buildPageLink, getParamValue, parsePageParam, type SearchParamsRecord } from "@/lib/query-params";
import PaginationControls from "@/components/shared/pagination-controls";
import FilterFormActions from "@/components/shared/filter-form-actions";
import LabeledSelectField from "@/components/shared/labeled-select-field";
import DashboardPageHeader from "@/components/shared/dashboard-page-header";
import ResultsSummary from "@/components/shared/results-summary";
import PropertyCardImage from "@/components/shared/property-card-image";
import {
  favoritesSortLabelMap,
  favoritesSortSelectOptions,
  isFavoritesSortOption,
  type FavoritesSortOption,
} from "@/lib/dashboard-filters";
import { formatCurrencyPKR } from "@/lib/format";
import EmptyStateCard from "@/components/shared/empty-state-card";

const PAGE_SIZE = 9;

export default async function FavoritesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? "";
  const params = await searchParams;
  const sortParam = getParamValue(params.sort);
  const pageParam = getParamValue(params.page);

  const sort: FavoritesSortOption = sortParam && isFavoritesSortOption(sortParam) ? sortParam : "newest";
  const page = parsePageParam(pageParam);
  const skip = (page - 1) * PAGE_SIZE;

  const orderBy = sort === "oldest" ? { createdAt: "asc" as const } : { createdAt: "desc" as const };

  const [totalCount, favorites] = await prisma.$transaction([
    prisma.favorite.count({
      where: { userId },
    }),
    prisma.favorite.findMany({
      where: { userId },
      orderBy,
      skip,
      take: PAGE_SIZE,
      include: {
        property: {
          include: { images: { take: 1 } },
        },
      },
    }),
  ]);

  const totalPages = Math.max(Math.ceil(totalCount / PAGE_SIZE), 1);
  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  const hasAnyFavorites = totalCount > 0;
  const isOutOfRangePage = hasAnyFavorites && page > totalPages;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-4"
        style={{ backgroundColor: "rgba(10,35,66,0.05)", border: "1px solid rgba(10,35,66,0.1)" }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#C9A84C" }}>Saved Portfolio</p>
          <p className="text-sm font-medium text-gray-700">Track high-intent opportunities and revisit shortlisted properties.</p>
        </div>
        <Link
          href="/search"
          className="inline-flex h-9 items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition hover:bg-gray-50"
          style={{ borderColor: "#0A2342", color: "#0A2342" }}
        >
          <BookmarkCheck className="h-4 w-4" />
          Discover more listings
        </Link>
      </div>

      <DashboardPageHeader
        title="Saved Properties"
        description="Properties you&apos;ve favorited for later viewing."
      />

      <form method="GET" className="grid gap-3 rounded-xl border bg-white p-4 shadow-sm sm:grid-cols-3" style={{ borderColor: "#e5e7eb" }}>
        <LabeledSelectField
          id="sort"
          name="sort"
          label="Sort By"
          defaultValue={sort}
          className="space-y-1 sm:col-span-2"
          options={favoritesSortSelectOptions}
        />
        <FilterFormActions className="flex items-end gap-2" resetHref="/dashboard/favorites" />
      </form>

      <p className="text-xs text-muted-foreground">
        Active filters: sort {favoritesSortLabelMap[sort]}, page {page}
      </p>

      {favorites.length === 0 ? (
        !hasAnyFavorites ? (
          <EmptyStateCard
            icon={<Heart className="h-12 w-12 text-muted-foreground/50" />}
            title="No favorites yet"
            description="Browse listings and save properties you like."
            actionLabel="Browse Listings"
            actionHref="/search"
          />
        ) : isOutOfRangePage ? (
          <EmptyStateCard
            icon={<Heart className="h-12 w-12 text-muted-foreground/50" />}
            title="No favorites on this page"
            description="Move back to the first page for available results."
            actionLabel="Go to first page"
            actionHref={buildPageLink(params, 1, "/dashboard/favorites")}
            actionVariant="outline"
          />
        ) : null
      ) : (
        <div className="space-y-4">
          <ResultsSummary
            skip={skip}
            shownCount={favorites.length}
            totalCount={totalCount}
            itemLabel="saved properties"
          />

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {favorites.map((fav) => (
              <div key={fav.id} className="overflow-hidden rounded-xl border bg-white shadow-sm" style={{ borderColor: "#e5e7eb" }}>
                <PropertyCardImage
                  imageUrl={fav.property.images[0]?.imageUrl}
                  alt={fav.property.title}
                  containerClassName="relative h-44 bg-gray-100"
                  fallback={<Building2 className="h-8 w-8 text-gray-300" />}
                >
                  <span
                    className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-semibold"
                    style={{ backgroundColor: "#C9A84C", color: "#0A2342" }}
                  >
                    {fav.property.purpose}
                  </span>
                </PropertyCardImage>
                <div className="p-4">
                  <p className="line-clamp-1 font-semibold" style={{ color: "#0A2342" }}>{fav.property.title}</p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {fav.property.city} &middot;{" "}
                    <span style={{ color: "#C9A84C", fontWeight: 600 }}>PKR {formatCurrencyPKR(fav.property.price)}</span>
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Link
                      href={`/search/${fav.property.id}`}
                      className="flex flex-1 items-center justify-center rounded-lg py-2 text-xs font-semibold text-white transition hover:opacity-90"
                      style={{ backgroundColor: "#0A2342" }}
                    >
                      View Property
                    </Link>
                    <FavoriteToggleButton
                      propertyId={fav.property.id}
                      initialFavorited
                      isAuthenticated
                      showLabel
                      refreshOnSuccess
                      className="shrink-0"
                    />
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
              prevHref={buildPageLink(params, page - 1, "/dashboard/favorites")}
              nextHref={buildPageLink(params, page + 1, "/dashboard/favorites")}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
