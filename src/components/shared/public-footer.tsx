import Link from "next/link";
import { Building2, MapPin, ShieldCheck, PhoneCall, Mail, Facebook, Instagram, Twitter } from "lucide-react";

const footerLinks = {
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Careers", href: "#" },
    { label: "Blog", href: "#" },
  ],
  Properties: [
    { label: "Buy Property", href: "/search?purpose=SELL" },
    { label: "Rent Property", href: "/search?purpose=RENT" },
    { label: "New Projects", href: "#" },
    { label: "Trending Listings", href: "#" },
  ],
  Cities: [
    { label: "Lahore", href: "/search?city=Lahore" },
    { label: "Karachi", href: "/search?city=Karachi" },
    { label: "Islamabad", href: "/search?city=Islamabad" },
    { label: "Rawalpindi", href: "/search?city=Rawalpindi" },
  ],
  Support: [
    { label: "Help Center", href: "#" },
    { label: "Terms of Use", href: "#" },
    { label: "Privacy Policy", href: "#" },
  ],
};

export default function PublicFooter() {
  return (
    <footer style={{ backgroundColor: "#0A2342" }}>
      {/* Top CTA strip */}
      <div style={{ backgroundColor: "#C9A84C" }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 lg:px-8">
          <p className="text-sm font-semibold text-white">
            Ready to market your property professionally?
          </p>
          <Link
            href="/post-property"
            className="inline-flex h-9 items-center rounded-md bg-white px-5 text-sm font-bold transition-opacity hover:opacity-90 focus-visible:outline-none"
            style={{ color: "#0A2342" }}
          >
            Post Your Listing
          </Link>
        </div>
      </div>

      {/* Main footer content */}
      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6">
          {/* Brand column */}
          <div className="space-y-5 lg:col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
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

            <p className="text-sm leading-relaxed text-white/60">
              Pakistan&apos;s trusted real estate marketplace for verified homes,
              apartments, plots, and commercial spaces. Buy, sell or rent with
              confidence.
            </p>

            <div className="space-y-2.5">
              <p className="flex items-center gap-2.5 text-xs text-white/50">
                <ShieldCheck className="h-4 w-4 flex-shrink-0" style={{ color: "#C9A84C" }} />
                Verified listing workflow
              </p>
              <p className="flex items-center gap-2.5 text-xs text-white/50">
                <MapPin className="h-4 w-4 flex-shrink-0" style={{ color: "#C9A84C" }} />
                Coverage across 40+ Pakistani cities
              </p>
              <p className="flex items-center gap-2.5 text-xs text-white/50">
                <PhoneCall className="h-4 w-4 flex-shrink-0" style={{ color: "#C9A84C" }} />
                Dedicated support for buyers &amp; sellers
              </p>
              <p className="flex items-center gap-2.5 text-xs text-white/50">
                <Mail className="h-4 w-4 flex-shrink-0" style={{ color: "#C9A84C" }} />
                contact@taha.pk
              </p>
            </div>

            {/* Social links */}
            <div className="flex items-center gap-3 pt-1">
              {[
                { Icon: Facebook, label: "Facebook" },
                { Icon: Instagram, label: "Instagram" },
                { Icon: Twitter, label: "Twitter/X" },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/60 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-none"
                >
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3
                className="mb-4 text-xs font-bold uppercase tracking-widest"
                style={{ color: "#C9A84C" }}
              >
                {heading}
              </h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href === "#" ? (
                      <span className="text-sm text-white/30">{link.label}</span>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-sm text-white/60 transition-colors hover:text-white focus-visible:outline-none"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 lg:px-8">
          <p className="text-xs text-white/40">
            &copy; {new Date().getFullYear()} Taha.pk &mdash; Professional real
            estate marketplace for Pakistan.
          </p>
          <div className="flex items-center gap-4">
            <Link href="#" className="text-xs text-white/40 hover:text-white/70">
              Privacy
            </Link>
            <Link href="#" className="text-xs text-white/40 hover:text-white/70">
              Terms
            </Link>
            <Link href="#" className="text-xs text-white/40 hover:text-white/70">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

