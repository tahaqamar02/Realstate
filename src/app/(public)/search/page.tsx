import Link from "next/link";
import { unstable_cache } from "next/cache";
import { Prisma, PropertyCategory, PropertyType, Purpose } from "@prisma/client";
import { getServerSession } from "next-auth";
import { Search, MapPin, BedDouble, Bath, Ruler, SlidersHorizontal } from "lucide-react";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrSetRedisCacheJsonWithLock, getRedisCacheVersion } from "@/lib/redis-cache";
import { buildPageLink, getParamValue, parsePageParam, type SearchParamsRecord } from "@/lib/query-params";
import { CATEGORY_SELECT_OPTIONS, PROPERTY_TYPE_SELECT_OPTIONS, PURPOSE_SELECT_OPTIONS } from "@/lib/search-filters";
import { propertySearchSchema } from "@/lib/validations/search";
import { FavoriteToggleButton } from "@/features/properties/components/favorite-toggle-button";
import { formatCurrencyPKR } from "@/lib/format";
import EmptyStateCard from "@/components/shared/empty-state-card";
import PaginationControls from "@/components/shared/pagination-controls";
import PropertyCardImage from "@/components/shared/property-card-image";
import FilterFormActions from "@/components/shared/filter-form-actions";
import LabeledSelectField from "@/components/shared/labeled-select-field";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 12;
const REDIS_CACHE_TTL_MS = 30_000;
const PUBLIC_SEARCH_CACHE_VERSION_KEY = "cache:public-search:version";

type PublicSearchFilters = {
  q?: string;
  city?: string;
  purpose?: Purpose;
  category?: PropertyCategory;
  type?: PropertyType;
  minPrice?: number;
  maxPrice?: number;
};

function buildSearchWhere(filters: PublicSearchFilters): Prisma.PropertyWhereInput {
  const where: Prisma.PropertyWhereInput = {
    status: "ACTIVE",
  };

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
      { city: { contains: filters.q, mode: "insensitive" } },
      { locationText: { contains: filters.q, mode: "insensitive" } },
    ];
  }

  if (filters.city) {
    where.city = { contains: filters.city, mode: "insensitive" };
  }

  if (filters.purpose) {
    where.purpose = filters.purpose;
  }

  if (filters.category) {
    where.propertyCategory = filters.category;
  }

  if (filters.type) {
    where.propertyType = filters.type;
  }

  if (filters.minPrice || filters.maxPrice) {
    where.price = {
      ...(filters.minPrice ? { gte: filters.minPrice } : {}),
      ...(filters.maxPrice ? { lte: filters.maxPrice } : {}),
    };
  }

  return where;
}

async function fetchPublicSearchData(filters: PublicSearchFilters, page: number) {
  const skip = (page - 1) * PAGE_SIZE;
  const where = buildSearchWhere(filters);

  try {
    const [totalCount, listings] = await prisma.$transaction([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: PAGE_SIZE,
        select: {
          id: true,
          title: true,
          city: true,
          locationText: true,
          purpose: true,
          propertyType: true,
          areaSize: true,
          areaUnit: true,
          price: true,
          beds: true,
          baths: true,
          images: {
            orderBy: { sortOrder: "asc" },
            take: 1,
            select: { imageUrl: true },
          },
        },
      }),
    ]);

    return { totalCount, listings, isServiceUnavailable: false };
  } catch {
    return {
      totalCount: 0,
      listings: [],
      isServiceUnavailable: true,
    };
  }
}

async function fetchPublicSearchDataWithRedisCache(filters: PublicSearchFilters, page: number) {
  const serializedFilters = JSON.stringify(filters);
  const version = await getRedisCacheVersion(PUBLIC_SEARCH_CACHE_VERSION_KEY);
  const cacheKey = `cache:public-search:v${version}:p${page}:f:${serializedFilters}`;
  const lockKey = `${cacheKey}:lock`;

  return getOrSetRedisCacheJsonWithLock({
    cacheKey,
    lockKey,
    cacheTtlMs: REDIS_CACHE_TTL_MS,
    loader: () => fetchPublicSearchData(filters, page),
  });
}

const getCachedPublicSearchData = unstable_cache(
  async (serializedFilters: string, page: number) => {
    const parsed = JSON.parse(serializedFilters) as PublicSearchFilters;
    return fetchPublicSearchData(parsed, page);
  },
  ["public-search-results-v1"],
  { revalidate: 30 },
);

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const rawSearchParams = await searchParams;
  const session = await getServerSession(authOptions);

  const parsed = propertySearchSchema.safeParse({
    q: getParamValue(rawSearchParams.q),
    city: getParamValue(rawSearchParams.city),
    purpose: getParamValue(rawSearchParams.purpose),
    category: getParamValue(rawSearchParams.category),
    type: getParamValue(rawSearchParams.type),
    minPrice: getParamValue(rawSearchParams.minPrice),
    maxPrice: getParamValue(rawSearchParams.maxPrice),
    page: getParamValue(rawSearchParams.page),
  });

  const filters = parsed.success
    ? parsed.data
    : {
        q: undefined,
        city: undefined,
        purpose: undefined,
        category: undefined,
        type: undefined,
        minPrice: undefined,
        maxPrice: undefined,
        page: undefined,
      };

  const page = parsePageParam(getParamValue(rawSearchParams.page));

  const normalizedFilters: PublicSearchFilters = {
    q: filters.q,
    city: filters.city,
    purpose: filters.purpose,
    category: filters.category,
    type: filters.type,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  };

  const { totalCount, listings, isServiceUnavailable } = session?.user?.id
    ? await fetchPublicSearchData(normalizedFilters, page)
    : await fetchPublicSearchDataWithRedisCache(normalizedFilters, page) ??
      await getCachedPublicSearchData(JSON.stringify(normalizedFilters), page);

  const totalPages = Math.max(Math.ceil(totalCount / PAGE_SIZE), 1);
  const hasPrev = page > 1;
  const hasNext = page < totalPages;
  const listingIds = listings.map((listing) => listing.id);

  const favoritePropertyIds =
    session?.user?.id && listingIds.length > 0
      ? await prisma.favorite.findMany({
          where: {
            userId: session.user.id,
            propertyId: { in: listingIds },
          },
          select: { propertyId: true },
        })
      : [];

  const favoritePropertyIdSet = new Set(favoritePropertyIds.map((item) => item.propertyId));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <div className="mb-8">
        <span
          className="mb-2 inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{ backgroundColor: "rgba(201,168,76,0.12)", color: "#C9A84C" }}
        >
          Real Estate Search
        </span>
        <h1 className="font-heading text-3xl font-bold lg:text-4xl" style={{ color: "#0A2342" }}>Property Search</h1>
        <p className="mt-1 text-sm text-gray-400">Find verified listings by location, type, and budget.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div
          className="h-fit rounded-2xl border bg-white p-5 shadow-sm lg:col-span-1 lg:sticky lg:top-20"
          style={{ borderColor: "#e5e7eb" }}
        >
          <div className="mb-4">
            <h3 className="inline-flex items-center gap-2 font-semibold" style={{ color: "#0A2342" }}>
              <SlidersHorizontal className="h-4 w-4" style={{ color: "#C9A84C" }} />
              Filter Listings
            </h3>
            <p className="mt-0.5 text-xs text-gray-400">Refine properties by market preferences</p>
          </div>
          <div>
            <form className="grid gap-3" method="GET">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  name="q"
                  defaultValue={filters.q ?? ""}
                  placeholder="Area, title, project"
                  className="pl-10"
                  aria-label="Search keyword"
                />
              </div>

              <Input name="city" defaultValue={filters.city ?? ""} placeholder="City" aria-label="City" />

              <LabeledSelectField
                id="purpose"
                name="purpose"
                label="Purpose"
                defaultValue={filters.purpose ?? ""}
                options={PURPOSE_SELECT_OPTIONS}
              />

              <LabeledSelectField
                id="category"
                name="category"
                label="Category"
                defaultValue={filters.category ?? ""}
                options={CATEGORY_SELECT_OPTIONS}
              />

              <LabeledSelectField
                id="type"
                name="type"
                label="Property Type"
                defaultValue={filters.type ?? ""}
                options={PROPERTY_TYPE_SELECT_OPTIONS}
              />

              <div className="grid grid-cols-2 gap-2">
                <Input
                  name="minPrice"
                  defaultValue={filters.minPrice?.toString() ?? ""}
                  placeholder="Min PKR"
                  aria-label="Minimum price in PKR"
                />

                <Input
                  name="maxPrice"
                  defaultValue={filters.maxPrice?.toString() ?? ""}
                  placeholder="Max PKR"
                  aria-label="Maximum price in PKR"
                />
              </div>

              <FilterFormActions
                className="flex gap-2"
                resetHref="/search"
                applyLabel="Apply Filters"
                applyIcon={<Search className="mr-2 h-4 w-4" />}
                applyVariant="default"
                resetVariant="outline"
              />
            </form>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-3">
          {isServiceUnavailable ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="status" aria-live="polite">
              Listings are temporarily unavailable. Please try again shortly.
            </div>
          ) : null}

          <div
            className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium"
            style={{ backgroundColor: "rgba(10,35,66,0.05)", color: "#0A2342" }}
            aria-live="polite"
            role="status"
          >
            <span style={{ color: "#C9A84C" }}>✦</span>
            {totalCount} result{totalCount !== 1 ? "s" : ""} found
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {filters.city ? <span className="rounded-full border bg-white px-2.5 py-1 text-gray-600" style={{ borderColor: "#e5e7eb" }}>City: {filters.city}</span> : null}
            {filters.purpose ? <span className="rounded-full border bg-white px-2.5 py-1 text-gray-600" style={{ borderColor: "#e5e7eb" }}>Purpose: {filters.purpose}</span> : null}
            {filters.category ? <span className="rounded-full border bg-white px-2.5 py-1 text-gray-600" style={{ borderColor: "#e5e7eb" }}>Category: {filters.category}</span> : null}
            {filters.type ? <span className="rounded-full border bg-white px-2.5 py-1 text-gray-600" style={{ borderColor: "#e5e7eb" }}>Type: {filters.type}</span> : null}
            {filters.minPrice ? <span className="rounded-full border bg-white px-2.5 py-1 text-gray-600" style={{ borderColor: "#e5e7eb" }}>Min: {filters.minPrice.toLocaleString("en-PK")}</span> : null}
            {filters.maxPrice ? <span className="rounded-full border bg-white px-2.5 py-1 text-gray-600" style={{ borderColor: "#e5e7eb" }}>Max: {filters.maxPrice.toLocaleString("en-PK")}</span> : null}
            {filters.q ? <span className="rounded-full border bg-white px-2.5 py-1 text-gray-600" style={{ borderColor: "#e5e7eb" }}>Keyword: {filters.q}</span> : null}
            {filters.city || filters.purpose || filters.category || filters.type || filters.minPrice || filters.maxPrice || filters.q ? (
              <Link
                href="/search"
                className="rounded-full px-2.5 py-1 font-semibold transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2"
                style={{ backgroundColor: "rgba(201,168,76,0.15)", color: "#8B6914" }}
              >
                Clear all
              </Link>
            ) : null}
          </div>

          {listings.length === 0 ? (
            <EmptyStateCard
              icon={<MapPin className="h-12 w-12 text-gray-300" />}
              title="No properties found"
              description="Try changing filters or search terms."
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <div
                  key={listing.id}
                  className="overflow-hidden rounded-2xl border bg-white shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
                  style={{ borderColor: "#e5e7eb" }}
                >
                  <PropertyCardImage
                    imageUrl={listing.images[0]?.imageUrl}
                    alt={listing.title}
                    containerClassName="relative h-48 bg-gray-100"
                    fallback="No image"
                    fallbackClassName="flex h-full items-center justify-center text-gray-400"
                  >
                    <FavoriteToggleButton
                      propertyId={listing.id}
                      initialFavorited={favoritePropertyIdSet.has(listing.id)}
                      isAuthenticated={Boolean(session?.user?.id)}
                      className="absolute right-2 top-2"
                    />
                    <span
                      className="absolute left-2 top-2 rounded-full px-2.5 py-1 text-xs font-bold"
                      style={{ backgroundColor: "#C9A84C", color: "#0A2342" }}
                    >
                      {listing.purpose}
                    </span>
                  </PropertyCardImage>

                  <div className="p-4">
                    <p className="line-clamp-1 font-semibold" style={{ color: "#0A2342" }}>{listing.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-gray-400">
                      {listing.city}{listing.locationText ? `, ${listing.locationText}` : ""}
                    </p>

                    <div
                      className="mt-3 grid grid-cols-3 gap-2 rounded-lg px-2 py-2 text-xs text-gray-400"
                      style={{ backgroundColor: "#F4F1EC" }}
                    >
                      <p className="flex items-center gap-1">
                        <Ruler className="h-3.5 w-3.5" />
                        {Number(listing.areaSize)} {listing.areaUnit}
                      </p>
                      <p className="flex items-center gap-1">
                        <BedDouble className="h-3.5 w-3.5" />
                        {listing.beds ?? "N/A"}
                      </p>
                      <p className="flex items-center gap-1">
                        <Bath className="h-3.5 w-3.5" />
                        {listing.baths ?? "N/A"}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <p className="font-bold" style={{ color: "#C9A84C" }}>PKR {formatCurrencyPKR(listing.price)}</p>
                      <p className="text-xs text-gray-400">{listing.propertyType}</p>
                    </div>

                    <Link
                      href={`/search/${listing.id}`}
                      className="mt-3 flex h-10 w-full items-center justify-center rounded-lg text-sm font-semibold text-white transition hover:opacity-90"
                      style={{ backgroundColor: "#0A2342" }}
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {totalPages > 1 ? (
        <div className="mt-8">
          <PaginationControls
            page={page}
            totalPages={totalPages}
            hasPrev={hasPrev}
            hasNext={hasNext}
            prevHref={buildPageLink(rawSearchParams, page - 1, "/search")}
            nextHref={buildPageLink(rawSearchParams, page + 1, "/search")}
          />
        </div>
      ) : null}
    </div>
  );
}
