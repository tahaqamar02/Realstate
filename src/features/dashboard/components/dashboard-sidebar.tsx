"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Heart,
  CreditCard,
  User,
  PlusCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";

const NAVY = "#0A2342";
const GOLD = "#C9A84C";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Post Property", href: "/post-property", icon: PlusCircle },
  { label: "My Listings", href: "/dashboard/my-listings", icon: Building2 },
  { label: "Favorites", href: "/dashboard/favorites", icon: Heart },
  { label: "Transactions", href: "/dashboard/transactions", icon: CreditCard },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

interface DashboardSidebarProps {
  collapsed?: boolean;
}

export default function DashboardSidebar({
  collapsed = false,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full flex-col transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
      style={{ backgroundColor: NAVY }}
    >
      {/* Brand */}
      <div
        className="flex h-16 items-center px-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
      >
        <Link
          href="/"
          className="flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
        >
          <Building2 className="h-7 w-7 shrink-0" style={{ color: GOLD }} />
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight text-white">
              Taha<span style={{ color: GOLD }}>.pk</span>
            </span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 py-4">
        <TooltipProvider delayDuration={0}>
          <nav className="flex flex-col gap-1 px-2">
            {!collapsed ? (
              <p
                className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                Navigation
              </p>
            ) : null}
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));

              const linkContent = (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30",
                    collapsed && "justify-center",
                  )}
                  style={
                    isActive
                      ? { backgroundColor: GOLD, color: NAVY }
                      : { color: "rgba(255,255,255,0.7)" }
                  }
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "rgba(255,255,255,0.08)";
                      (e.currentTarget as HTMLAnchorElement).style.color = "white";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "transparent";
                      (e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.7)";
                    }
                  }}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );

              if (collapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                    <TooltipContent side="right" className="bg-white text-gray-900">
                      <p>{item.label}</p>
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return linkContent;
            })}
          </nav>
        </TooltipProvider>
      </ScrollArea>

      {/* Footer */}
      <div
        className="p-4"
        style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
      >
        {!collapsed && (
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
            &copy; {new Date().getFullYear()} Taha.pk
          </p>
        )}
      </div>
    </aside>
  );
}
