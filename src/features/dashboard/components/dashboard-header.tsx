"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Bell,
  LogOut,
  Settings,
  User,
  PanelLeftClose,
  PanelLeft,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import DashboardSidebar from "./dashboard-sidebar";

interface DashboardHeaderProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function DashboardHeader({
  collapsed,
  onToggle,
}: DashboardHeaderProps) {
  const { data: session } = useSession();
  const user = session?.user;
  const pathname = usePathname();

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const pageTitle =
    pathname === "/dashboard"
      ? "Portfolio Overview"
      : pathname.includes("/my-listings")
        ? "My Listings"
        : pathname.includes("/favorites")
          ? "Saved Properties"
          : pathname.includes("/transactions")
            ? "Transactions"
            : pathname.includes("/profile")
              ? "Profile Settings"
              : "Dashboard";

  return (
    <header
      className="flex h-16 items-center justify-between px-4 lg:px-6"
      style={{
        backgroundColor: "white",
        borderBottom: "1px solid #e5e7eb",
        boxShadow: "0 1px 3px rgba(10,35,66,0.06)",
      }}
    >
      <div className="flex items-center gap-2">
        {/* Desktop collapse toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:inline-flex"
          onClick={onToggle}
          style={{ color: "#0A2342" }}
        >
          {collapsed ? (
            <PanelLeft className="h-5 w-5" />
          ) : (
            <PanelLeftClose className="h-5 w-5" />
          )}
          <span className="sr-only">Toggle sidebar</span>
        </Button>

        {/* Mobile menu */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" style={{ color: "#0A2342" }}>
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <DashboardSidebar />
          </SheetContent>
        </Sheet>

        <div className="hidden items-center gap-2 pl-2 sm:flex">
          <Building2 className="h-4 w-4" style={{ color: "#C9A84C" }} />
          <div>
            <p className="text-xs text-gray-400">Dashboard</p>
            <p className="text-sm font-semibold leading-none" style={{ color: "#0A2342" }}>{pageTitle}</p>
          </div>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Credits badge */}
        {user && (
          <span
            className="hidden rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex items-center gap-1"
            style={{ backgroundColor: "rgba(201,168,76,0.12)", color: "#8B6914" }}
          >
            <span style={{ color: "#C9A84C" }}>✦</span>
            {user.credits ?? 0} Credits
          </span>
        )}

        {/* Notifications  */}
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border transition hover:bg-gray-50"
          style={{ borderColor: "#e5e7eb", color: "#0A2342" }}
        >
          <Bell className="h-5 w-5" />
          <span
            className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full"
            style={{ backgroundColor: "#ef4444" }}
          />
          <span className="sr-only">Notifications</span>
        </button>

        {/* User dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user?.image ?? ""} alt={user?.name ?? ""} />
                <AvatarFallback
                  className="text-sm font-bold text-white"
                  style={{ backgroundColor: "#0A2342" }}
                >
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold leading-none" style={{ color: "#0A2342" }}>
                  {user?.name ?? "User"}
                </p>
                <p className="text-xs leading-none text-gray-400">
                  {user?.email ?? ""}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/profile">
                <User className="mr-2 h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/profile">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
