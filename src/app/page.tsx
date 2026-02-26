import Link from "next/link";
import {
  Building2,
  Search,
  MapPin,
  Home,
  Landmark,
  ShieldCheck,
  BadgeCheck,
  ArrowRight,
  BedDouble,
  Bath,
  Ruler,
  Phone,
  Star,
} from "lucide-react";
import PublicNavbar from "@/components/shared/public-navbar";
import PublicFooter from "@/components/shared/public-footer";

const marketStats = [
  { label: "Active Listings", value: "48,000+" },
  { label: "Verified Agents", value: "2,300+" },
  { label: "Monthly Buyers", value: "1.2M+" },
  { label: "Cities Covered", value: "40+" },
];

const cities = [
  { name: "Lahore", subtitle: "DHA, Bahria, Johar Town", href: "/search?city=Lahore", listings: "12,400+" },
  { name: "Karachi", subtitle: "DHA, Clifton, Gulshan", href: "/search?city=Karachi", listings: "9,800+" },
  { name: "Islamabad", subtitle: "F-10, G-13, Bahria Enclave", href: "/search?city=Islamabad", listings: "7,200+" },
  { name: "Rawalpindi", subtitle: "Bahria Town, Saddar, Chaklala", href: "/search?city=Rawalpindi", listings: "4,600+" },
  { name: "Faisalabad", subtitle: "Canal Road, D-Ground", href: "/search?city=Faisalabad", listings: "3,900+" },
  { name: "Multan", subtitle: "Cantt, Model Town, Bosan", href: "/search?city=Multan", listings: "2,800+" },
];

const featuredListings = [
  {
    title: "Modern 10 Marla House",
    city: "DHA Phase 6, Lahore",
    price: "PKR 6.8 Crore",
    beds: "5",
    baths: "6",
    area: "10 Marla",
    tag: "For Sale",
    href: "/search?city=Lahore&type=HOUSE",
  },
  {
    title: "Luxury Apartment with View",
    city: "Clifton Block 8, Karachi",
    price: "PKR 3.2 Crore",
    beds: "3",
    baths: "3",
    area: "1850 Sq Ft",
    tag: "For Sale",
    href: "/search?city=Karachi&type=FLAT",
  },
  {
    title: "Prime Residential Plot",
    city: "Bahria Town, Islamabad",
    price: "PKR 1.65 Crore",
    beds: "â€”",
    baths: "â€”",
    area: "10 Marla",
    tag: "Plot",
    href: "/search?city=Islamabad&type=RESIDENTIAL_PLOT",
  },
];

const propertyTypes = [
  { label: "Houses", icon: Home, href: "/search?type=HOUSE", count: "14,200+" },
  { label: "Apartments", icon: Building2, href: "/search?type=FLAT", count: "8,500+" },
  { label: "Plots", icon: MapPin, href: "/search?type=RESIDENTIAL_PLOT", count: "9,100+" },
  { label: "Commercial", icon: Landmark, href: "/search?category=COMMERCIAL", count: "5,600+" },
];

const trustFeatures = [
  {
    icon: ShieldCheck,
    title: "Verified Listings",
    desc: "Every property goes through a structured verification process before appearing in results â€” so you only see genuine listings.",
  },
  {
    icon: BadgeCheck,
    title: "Trusted Agents",
    desc: "Work with experienced real estate professionals. Compare listings, prices, and neighborhoods with full transparency.",
  },
  {
    icon: Star,
    title: "Smart Search",
    desc: "Filter by purpose, type, city, size, and price range. Find your ideal property faster with our powerful search engine.",
  },
  {
    icon: Phone,
    title: "Dedicated Support",
    desc: "Our support team is available to guide buyers, sellers, and renters through every step of the process.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FAF9F6" }}>
      <a
        href="#main-content"
        className="sr-only fixed left-3 top-3 z-[60] rounded-md bg-white px-3 py-2 text-sm font-medium shadow focus:not-sr-only"
      >
        Skip to main content
      </a>

      <PublicNavbar />

      <main id="main-content">
        {/* â”€â”€ HERO â”€â”€ */}
        <section
          className="relative overflow-hidden py-20 lg:py-28"
          style={{ backgroundColor: "#0A2342" }}
        >
          {/* Subtle background pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-5"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, #C9A84C 0, #C9A84C 1px, transparent 0, transparent 50%)",
              backgroundSize: "20px 20px",
            }}
          />

          <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p
                className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-widest"
                style={{ backgroundColor: "rgba(201,168,76,0.15)", color: "#C9A84C" }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: "#C9A84C" }}
                />
                Pakistan&apos;s Premier Property Portal
              </p>

              <h1
                className="mb-6 font-heading text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl"
              >
                Find Your Perfect{" "}
                <span style={{ color: "#C9A84C" }}>Property</span>{" "}
                in Pakistan
              </h1>

              <p className="mb-10 text-base text-white/70 sm:text-lg">
                Explore verified homes, apartments, plots &amp; commercial spaces across
                40+ cities. Buy, rent, or sell â€” all in one place.
              </p>

              {/* Search Bar */}
              <div className="mx-auto max-w-2xl">
                <div className="mb-3 flex gap-1 rounded-lg border border-white/20 p-1">
                  <Link
                    href="/search?purpose=SELL"
                    className="flex-1 rounded-md py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    style={{ backgroundColor: "rgba(201,168,76,0.2)" }}
                  >
                    Buy
                  </Link>
                  <Link
                    href="/search?purpose=RENT"
                    className="flex-1 rounded-md py-2 text-center text-sm font-medium text-white/70 transition-colors hover:bg-white/10"
                  >
                    Rent
                  </Link>
                  <Link
                    href="/search?type=RESIDENTIAL_PLOT"
                    className="flex-1 rounded-md py-2 text-center text-sm font-medium text-white/70 transition-colors hover:bg-white/10"
                  >
                    Plots
                  </Link>
                </div>

                <div className="flex overflow-hidden rounded-xl bg-white shadow-2xl">
                  <div className="flex flex-1 items-center gap-3 px-4">
                    <Search className="h-5 w-5 flex-shrink-0 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by city, area or project..."
                      className="flex-1 py-4 text-sm text-gray-800 outline-none placeholder:text-gray-400"
                      aria-label="Search by city, area or project"
                      readOnly
                    />
                  </div>
                  <Link
                    href="/search"
                    className="flex items-center gap-2 px-6 py-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "#C9A84C" }}
                  >
                    Search
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {["DHA Lahore", "Bahria Town", "F-10 Islamabad", "Clifton Karachi"].map((tag) => (
                    <Link
                      key={tag}
                      href={`/search?q=${tag}`}
                      className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/60 transition-colors hover:border-white/40 hover:text-white/90"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* â”€â”€ STATS BAR â”€â”€ */}
        <section className="border-b bg-white shadow-sm">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid grid-cols-2 divide-x divide-gray-100 lg:grid-cols-4">
              {marketStats.map((stat) => (
                <div key={stat.label} className="px-6 py-6 text-center">
                  <p
                    className="font-heading text-2xl font-bold lg:text-3xl"
                    style={{ color: "#0A2342" }}
                  >
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* â”€â”€ PROPERTY TYPES â”€â”€ */}
        <section className="py-14">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mb-8 text-center">
              <h2
                className="font-heading text-3xl font-bold tracking-tight"
                style={{ color: "#0A2342" }}
              >
                Browse by Property Type
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Find exactly what you&apos;re looking for
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {propertyTypes.map((type) => (
                <Link
                  key={type.label}
                  href={type.href}
                  className="group flex flex-col items-center gap-3 rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2"
                  style={{ ["--tw-ring-color" as string]: "#C9A84C" }}
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-full transition-colors group-hover:bg-opacity-20"
                    style={{ backgroundColor: "rgba(201,168,76,0.12)" }}
                  >
                    <type.icon
                      className="h-6 w-6"
                      style={{ color: "#C9A84C" }}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: "#0A2342" }}>
                      {type.label}
                    </p>
                    <p className="text-xs text-gray-400">{type.count} listings</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* â”€â”€ FEATURED LISTINGS â”€â”€ */}
        <section className="border-y py-14" style={{ backgroundColor: "#F4F1EC" }}>
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <h2
                  className="font-heading text-3xl font-bold tracking-tight"
                  style={{ color: "#0A2342" }}
                >
                  Featured Properties
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  High-demand listings in top locations
                </p>
              </div>
              <Link
                href="/search"
                className="hidden items-center gap-1.5 text-sm font-semibold sm:flex"
                style={{ color: "#C9A84C" }}
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredListings.map((listing) => (
                <Link
                  key={listing.title}
                  href={listing.href}
                  className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none"
                >
                  {/* Image placeholder */}
                  <div
                    className="relative h-52 overflow-hidden"
                    style={{
                      background: "linear-gradient(135deg, #0A2342 0%, #1A3A5C 60%, #0D2B52 100%)",
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    {/* Property type tag */}
                    <span
                      className="absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-bold text-white"
                      style={{ backgroundColor: "#C9A84C" }}
                    >
                      {listing.tag}
                    </span>
                    {/* Location */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-white/80" />
                      <p className="text-xs text-white/90">{listing.city}</p>
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="p-4">
                    <h3
                      className="mb-1 font-heading text-base font-semibold leading-snug group-hover:underline"
                      style={{ color: "#0A2342" }}
                    >
                      {listing.title}
                    </h3>

                    <div className="mb-3 flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <BedDouble className="h-3.5 w-3.5" />
                        {listing.beds} Beds
                      </span>
                      <span className="flex items-center gap-1">
                        <Bath className="h-3.5 w-3.5" />
                        {listing.baths} Baths
                      </span>
                      <span className="flex items-center gap-1">
                        <Ruler className="h-3.5 w-3.5" />
                        {listing.area}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <p
                        className="font-heading text-lg font-bold"
                        style={{ color: "#C9A84C" }}
                      >
                        {listing.price}
                      </p>
                      <span
                        className="rounded-md px-3 py-1 text-xs font-semibold text-white"
                        style={{ backgroundColor: "#0A2342" }}
                      >
                        View Details
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-6 text-center sm:hidden">
              <Link
                href="/search"
                className="inline-flex items-center gap-1.5 text-sm font-semibold"
                style={{ color: "#C9A84C" }}
              >
                View All Listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* â”€â”€ EXPLORE BY CITY â”€â”€ */}
        <section className="py-14">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mb-8 text-center">
              <h2
                className="font-heading text-3xl font-bold tracking-tight"
                style={{ color: "#0A2342" }}
              >
                Explore by City
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Discover opportunities in Pakistan&apos;s top real estate markets
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cities.map((city) => (
                <Link
                  key={city.name}
                  href={city.href}
                  className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-full"
                        style={{ backgroundColor: "rgba(10,35,66,0.07)" }}
                      >
                        <MapPin className="h-5 w-5" style={{ color: "#0A2342" }} />
                      </div>
                      <div>
                        <p
                          className="font-semibold group-hover:underline"
                          style={{ color: "#0A2342" }}
                        >
                          {city.name}
                        </p>
                        <p className="text-xs text-gray-400">{city.subtitle}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className="text-sm font-bold"
                        style={{ color: "#C9A84C" }}
                      >
                        {city.listings}
                      </p>
                      <p className="text-xs text-gray-400">listings</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* â”€â”€ WHY CHOOSE US â”€â”€ */}
        <section className="py-14" style={{ backgroundColor: "#0A2342" }}>
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="mb-10 text-center">
              <h2
                className="font-heading text-3xl font-bold tracking-tight text-white"
              >
                Why Choose{" "}
                <span style={{ color: "#C9A84C" }}>Taha.pk</span>
              </h2>
              <p className="mt-2 text-sm text-white/60">
                Built for Pakistan&apos;s real estate market
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {trustFeatures.map((feat) => (
                <div
                  key={feat.title}
                  className="rounded-xl border border-white/10 p-6"
                  style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                >
                  <div
                    className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg"
                    style={{ backgroundColor: "rgba(201,168,76,0.2)" }}
                  >
                    <feat.icon className="h-5 w-5" style={{ color: "#C9A84C" }} />
                  </div>
                  <h3 className="mb-2 text-sm font-bold text-white">{feat.title}</h3>
                  <p className="text-xs leading-relaxed text-white/60">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* â”€â”€ CTA â”€â”€ */}
        <section className="py-14" style={{ backgroundColor: "#F4F1EC" }}>
          <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
            <h2
              className="font-heading text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: "#0A2342" }}
            >
              Ready to List Your Property?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-gray-600 sm:text-base">
              Create your listing, upload photos, and reach thousands of qualified
              buyers and renters across Pakistan â€” completely free.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/post-property"
                className="inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold text-white shadow-lg transition-opacity hover:opacity-90"
                style={{ backgroundColor: "#C9A84C" }}
              >
                Post Your Property
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-xl border-2 px-8 py-3.5 text-sm font-bold transition-colors hover:bg-white"
                style={{ borderColor: "#0A2342", color: "#0A2342" }}
              >
                Browse Listings
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

