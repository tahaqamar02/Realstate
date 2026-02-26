import Link from "next/link";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { BedDouble, Bath, Ruler, MapPin, PhoneCall, Mail, ShieldCheck } from "lucide-react";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrSetRedisCacheJsonWithLock, getRedisCacheVersion } from "@/lib/redis-cache";
import { FavoriteToggleButton } from "@/features/properties/components/favorite-toggle-button";
import { formatCurrencyPKR } from "@/lib/format";
import { Button } from "@/components/ui/button";

const REDIS_CACHE_TTL_MS = 30_000;
const PUBLIC_PROPERTY_DETAIL_CACHE_VERSION_KEY = "cache:public-detail:version";

async function fetchPropertyDetail(id: string) {
  try {
    const property = await prisma.property.findUnique({
      where: { id, status: "ACTIVE" },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 6 },
        user: { select: { name: true, email: true, phoneNo: true } },
        features: { select: { featureName: true } },
      },
    });

    return { property, isServiceUnavailable: false };
  } catch {
    return { property: null, isServiceUnavailable: true };
  }
}

const getCachedPropertyDetail = unstable_cache(
  async (id: string) => fetchPropertyDetail(id),
  ["public-property-detail-v1"],
  { revalidate: 30 },
);

async function fetchPropertyDetailWithRedisCache(id: string) {
  const version = await getRedisCacheVersion(PUBLIC_PROPERTY_DETAIL_CACHE_VERSION_KEY);
  const cacheKey = `cache:public-detail:v${version}:id:${id}`;
  const lockKey = `${cacheKey}:lock`;

  const value = await getOrSetRedisCacheJsonWithLock({
    cacheKey,
    lockKey,
    cacheTtlMs: REDIS_CACHE_TTL_MS,
    loader: () => fetchPropertyDetail(id),
  });

  if (value.isServiceUnavailable) {
    return null;
  }

  return value;
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  const { property, isServiceUnavailable } = session?.user?.id
    ? await fetchPropertyDetail(id)
    : await fetchPropertyDetailWithRedisCache(id) ?? await getCachedPropertyDetail(id);

  if (isServiceUnavailable) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="rounded-2xl border bg-white p-8 text-center shadow-sm" style={{ borderColor: "#e5e7eb" }}>
          <h2 className="text-xl font-bold" style={{ color: "#0A2342" }}>Listing Temporarily Unavailable</h2>
          <p className="mt-2 text-sm text-gray-400">We are unable to load this listing right now. Please try again shortly.</p>
          <Link
            href="/search"
            className="mt-5 inline-flex h-10 items-center rounded-lg border px-5 text-sm font-semibold transition hover:bg-gray-50"
            style={{ borderColor: "#0A2342", color: "#0A2342" }}
          >
            Back to Search
          </Link>
        </div>
      </div>
    );
  }

  if (!property) {
    notFound();
  }

  const existingFavorite = session?.user?.id
    ? await prisma.favorite.findUnique({
        where: {
          userId_propertyId: {
            userId: session.user.id,
            propertyId: property.id,
          },
        },
        select: { id: true },
      })
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <span
            className="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: "rgba(201,168,76,0.12)", color: "#8B6914" }}
          >
            {property.purpose} &bull; {property.propertyType}
          </span>
          <h1 className="font-heading text-2xl font-bold lg:text-3xl" style={{ color: "#0A2342" }}>{property.title}</h1>
          <p className="flex items-center gap-1 text-sm text-gray-400">
            <MapPin className="h-4 w-4" />
            {property.city}{property.locationText ? `, ${property.locationText}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FavoriteToggleButton
            propertyId={property.id}
            initialFavorited={Boolean(existingFavorite)}
            isAuthenticated={Boolean(session?.user?.id)}
            showLabel
          />
          <Link
            href="/search"
            className="inline-flex h-9 items-center rounded-lg border px-4 text-sm font-semibold transition hover:bg-gray-50"
            style={{ borderColor: "#0A2342", color: "#0A2342" }}
          >
            Back to Search
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-5 lg:col-span-2">
          {/* Image gallery */}
          <div className="overflow-hidden rounded-2xl border bg-white shadow-sm" style={{ borderColor: "#e5e7eb" }}>
            {property.images.length > 0 ? (
              <div className="space-y-2 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={property.images[0]?.imageUrl}
                  alt={property.title}
                  className="h-72 w-full rounded-xl object-cover lg:h-[28rem]"
                  loading="eager"
                  decoding="async"
                />
                {property.images.length > 1 ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {property.images.slice(1).map((img) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={img.id}
                        src={img.imageUrl}
                        alt={`${property.title} photo`}
                        className="h-20 w-full rounded-lg object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex h-72 items-center justify-center text-gray-400 lg:h-[28rem]" style={{ backgroundColor: "#F4F1EC" }}>
                No images uploaded
              </div>
            )}
          </div>

          {/* Property details */}
          <div className="rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
            <h2 className="mb-0.5 font-semibold" style={{ color: "#0A2342" }}>Property Details</h2>
            <p className="mb-4 text-xs text-gray-400">Essential specifications and space details</p>
            <p className="text-sm leading-7 text-gray-600">{property.description}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl p-4" style={{ backgroundColor: "#F4F1EC" }}>
                <p className="text-xs text-gray-400">Area</p>
                <p className="mt-1 flex items-center gap-1 font-semibold" style={{ color: "#0A2342" }}>
                  <Ruler className="h-4 w-4" style={{ color: "#C9A84C" }} />
                  {Number(property.areaSize)} {property.areaUnit}
                </p>
              </div>
              <div className="rounded-xl p-4" style={{ backgroundColor: "#F4F1EC" }}>
                <p className="text-xs text-gray-400">Bedrooms</p>
                <p className="mt-1 flex items-center gap-1 font-semibold" style={{ color: "#0A2342" }}>
                  <BedDouble className="h-4 w-4" style={{ color: "#C9A84C" }} />
                  {property.beds ?? "N/A"}
                </p>
              </div>
              <div className="rounded-xl p-4" style={{ backgroundColor: "#F4F1EC" }}>
                <p className="text-xs text-gray-400">Bathrooms</p>
                <p className="mt-1 flex items-center gap-1 font-semibold" style={{ color: "#0A2342" }}>
                  <Bath className="h-4 w-4" style={{ color: "#C9A84C" }} />
                  {property.baths ?? "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Price card */}
          <div className="rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
            <p className="text-xs text-gray-400">Asking Price</p>
            <p className="mt-2 text-3xl font-extrabold" style={{ color: "#C9A84C" }}>PKR {formatCurrencyPKR(property.price)}</p>
            <p className="mb-5 mt-0.5 text-xs text-gray-400">Current market offer for this property</p>
            <div className="grid gap-2">
              <Link
                href="/contact"
                className="flex h-11 w-full items-center justify-center rounded-lg text-sm font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: "#0A2342" }}
              >
                Request Visit
              </Link>
              <Link
                href="/contact"
                className="flex h-11 w-full items-center justify-center rounded-lg border text-sm font-semibold transition hover:bg-gray-50"
                style={{ borderColor: "#0A2342", color: "#0A2342" }}
              >
                Get More Details
              </Link>
            </div>
          </div>

          {/* Seller card */}
          <div className="rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
            <h3 className="mb-3 font-semibold" style={{ color: "#0A2342" }}>Seller Information</h3>
            <p className="font-medium" style={{ color: "#0A2342" }}>{property.user.name}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
              <Mail className="h-4 w-4" style={{ color: "#C9A84C" }} />
              {property.user.email}
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-sm text-gray-500">
              <PhoneCall className="h-4 w-4" style={{ color: "#C9A84C" }} />
              {property.user.phoneNo ?? "Phone not shared"}
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
              <ShieldCheck className="h-3.5 w-3.5" style={{ color: "#C9A84C" }} />
              Listing reviewed by platform checks
            </p>
          </div>

          {/* Features card */}
          <div className="rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
            <h3 className="mb-3 font-semibold" style={{ color: "#0A2342" }}>Features</h3>
            {property.features.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {property.features.map((feature) => (
                  <span
                    key={feature.featureName}
                    className="rounded-full px-3 py-1 text-xs font-medium"
                    style={{ backgroundColor: "rgba(10,35,66,0.07)", color: "#0A2342" }}
                  >
                    {feature.featureName}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No features listed.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
