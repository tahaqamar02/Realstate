import Link from "next/link";
import {
  Building2,
  ShieldCheck,
  Users,
  MapPin,
  TrendingUp,
  Star,
  ArrowRight,
} from "lucide-react";

const stats = [
  { value: "48,000+", label: "Active Listings" },
  { value: "2,300+", label: "Verified Agents" },
  { value: "40+", label: "Cities Covered" },
  { value: "1.2M+", label: "Monthly Buyers" },
];

const values = [
  {
    icon: Building2,
    title: "Structured Discovery",
    desc: "Search homes, plots, and commercial spaces with market-focused filters and clean listing details â€” no noise, just results.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Verification",
    desc: "We prioritize listing quality checks, transparent property information, and better lead confidence for every transaction.",
  },
  {
    icon: Users,
    title: "Buyer & Agent Workflow",
    desc: "Built for serious property transactions, from shortlisting and inquiries to final decision support.",
  },
  {
    icon: TrendingUp,
    title: "Market Intelligence",
    desc: "Get price trends, neighbourhood insights, and demand signals to make smarter investment decisions.",
  },
  {
    icon: MapPin,
    title: "National Coverage",
    desc: "From DHA Lahore to Clifton Karachi to Bahria Islamabad â€” we cover 40+ cities and growing.",
  },
  {
    icon: Star,
    title: "Trusted by Thousands",
    desc: "Thousands of buyers, sellers, and agents rely on Taha.pk daily to power their real estate journey.",
  },
];

const cities = [
  "Lahore", "Karachi", "Islamabad", "Rawalpindi",
  "Faisalabad", "Multan", "Peshawar", "Gujranwala",
  "Sialkot", "Quetta", "Hyderabad", "Bahawalpur",
];

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section
        className="relative overflow-hidden py-20 lg:py-28"
        style={{ backgroundColor: "#0A2342" }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg,#C9A84C 0,#C9A84C 1px,transparent 0,transparent 50%)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="relative mx-auto max-w-4xl px-4 text-center lg:px-8">
          <p
            className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-widest"
            style={{ backgroundColor: "rgba(201,168,76,0.15)", color: "#C9A84C" }}
          >
            About Taha.pk
          </p>
          <h1 className="font-heading text-4xl font-bold leading-tight text-white sm:text-5xl">
            Building a More Trustworthy{" "}
            <span style={{ color: "#C9A84C" }}>Real Estate</span> Experience
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-white/60">
            Taha.pk helps buyers, sellers, and agents connect through structured
            property discovery, clearer listing information, and a professional
            lead journey across Pakistan.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid grid-cols-2 divide-x divide-gray-100 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="px-6 py-8 text-center">
                <p
                  className="font-heading text-3xl font-bold lg:text-4xl"
                  style={{ color: "#0A2342" }}
                >
                  {s.value}
                </p>
                <p className="mt-1 text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16" style={{ backgroundColor: "#FAF9F6" }}>
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2
              className="font-heading text-3xl font-bold tracking-tight"
              style={{ color: "#0A2342" }}
            >
              Our Mission
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gray-600">
              Pakistan&apos;s property market has long been fragmented â€” listings
              with incomplete information, unverified agents, and opaque pricing.
              We built Taha.pk to change that. Our goal is a transparent,
              efficient, and trustworthy marketplace where every buyer finds the
              right home and every seller reaches the right audience.
            </p>
          </div>
        </div>
      </section>

      {/* Values grid */}
      <section className="border-y py-16" style={{ backgroundColor: "#F4F1EC" }}>
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-10 text-center">
            <h2
              className="font-heading text-3xl font-bold tracking-tight"
              style={{ color: "#0A2342" }}
            >
              What Sets Us Apart
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v) => (
              <div
                key={v.title}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div
                  className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg"
                  style={{ backgroundColor: "rgba(201,168,76,0.12)" }}
                >
                  <v.icon className="h-5 w-5" style={{ color: "#C9A84C" }} />
                </div>
                <h3 className="mb-2 font-semibold" style={{ color: "#0A2342" }}>
                  {v.title}
                </h3>
                <p className="text-sm leading-relaxed text-gray-500">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cities */}
      <section className="py-16" style={{ backgroundColor: "#0A2342" }}>
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="font-heading text-3xl font-bold text-white">
              Coverage Across Pakistan
            </h2>
            <p className="mt-2 text-sm text-white/60">
              Focused on high-demand urban and growth corridors
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {cities.map((city) => (
              <Link
                key={city}
                href={`/search?city=${city}`}
                className="rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/70 transition-colors hover:border-white/40 hover:text-white"
              >
                {city}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16" style={{ backgroundColor: "#FAF9F6" }}>
        <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
          <h2
            className="font-heading text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: "#0A2342" }}
          >
            Looking to Buy, Sell, or Rent?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-gray-600 sm:text-base">
            Start exploring live opportunities or publish your listing to reach
            serious buyers and tenants across Pakistan.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold text-white shadow-lg transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#C9A84C" }}
            >
              Browse Properties
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/post-property"
              className="inline-flex items-center gap-2 rounded-xl border-2 px-8 py-3.5 text-sm font-bold transition-colors hover:bg-gray-50"
              style={{ borderColor: "#0A2342", color: "#0A2342" }}
            >
              Post Property
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}


