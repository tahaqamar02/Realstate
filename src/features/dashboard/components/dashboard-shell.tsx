"use client";

import { useState } from "react";
import DashboardSidebar from "@/features/dashboard/components/dashboard-sidebar";
import DashboardHeader from "@/features/dashboard/components/dashboard-header";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: "#FAF9F6" }}>
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <DashboardSidebar collapsed={collapsed} />
      </div>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader
          collapsed={collapsed}
          onToggle={() => setCollapsed((prev) => !prev)}
        />
        <main className="flex-1 overflow-y-auto px-4 py-5 lg:px-6 lg:py-6">{children}</main>
      </div>
    </div>
  );
}
