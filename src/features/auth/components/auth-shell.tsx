import type { ReactNode } from "react";
import Link from "next/link";
import { Building2, MapPin, ShieldCheck, TrendingUp } from "lucide-react";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* Left branding panel */}
      <div
        className="hidden flex-col justify-between p-10 lg:flex lg:w-[45%]"
        style={{ backgroundColor: "#0A2342" }}
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 self-start rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
        >
          <div
            className="flex h-9 w-9 items-center justify-center rounded-md"
            style={{ backgroundColor: "#C9A84C" }}
          >
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Taha<span style={{ color: "#C9A84C" }}>.pk</span>
          </span>
        </Link>

        {/* Center text */}
        <div className="space-y-6">
          <p
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-widest"
            style={{ backgroundColor: "rgba(201,168,76,0.15)", color: "#C9A84C" }}
          >
            Pakistan&apos;s Premier Property Portal
          </p>
          <h2 className="font-heading text-3xl font-bold leading-snug text-white xl:text-4xl">
            Your Gateway to Pakistan&apos;s{" "}
            <span style={{ color: "#C9A84C" }}>Best Properties</span>
          </h2>
          <p className="text-sm leading-relaxed text-white/60">
            Join thousands of buyers, sellers and agents who trust Taha.pk to
            find verified homes, plots and commercial spaces across 40+ cities.
          </p>

          <div className="space-y-3 pt-2">
            {[
              { icon: ShieldCheck, text: "Verified listings only" },
              { icon: MapPin, text: "40+ cities covered across Pakistan" },
              { icon: TrendingUp, text: "Live market data & price insights" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-white/70">
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-full"
                  style={{ backgroundColor: "rgba(201,168,76,0.15)" }}
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: "#C9A84C" }} />
                </div>
                {text}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-white/30">
          &copy; {new Date().getFullYear()} Taha.pk — trusted real estate marketplace
        </p>
      </div>

      {/* Right form panel */}
      <main
        className="flex flex-1 flex-col items-center justify-center px-4 py-10"
        style={{ backgroundColor: "#FAF9F6" }}
      >
        {/* Mobile logo */}
        <Link
          href="/"
          className="mb-8 flex items-center gap-2 rounded-sm lg:hidden focus-visible:outline-none"
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-md"
            style={{ backgroundColor: "#0A2342" }}
          >
            <Building2 className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold" style={{ color: "#0A2342" }}>
            Taha<span style={{ color: "#C9A84C" }}>.pk</span>
          </span>
        </Link>

        <div className="w-full max-w-md">
          <div className="mb-6">
            <h1
              className="font-heading text-2xl font-bold tracking-tight md:text-3xl"
              style={{ color: "#0A2342" }}
            >
              {title}
            </h1>
            <p className="mt-1 text-sm text-gray-500">{description}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
