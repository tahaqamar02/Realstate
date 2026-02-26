"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import DashboardPageHeader from "@/components/shared/dashboard-page-header";
import { assertApiSuccess, parseApiResponse } from "@/lib/api-client";

export default function ProfilePage() {
  const { data: session, update: updateSession } = useSession();
  const user = session?.user;

  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  async function handleSave() {
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const parsed = await parseApiResponse<{
        id: string;
        name: string;
        email: string;
      }>(res);

      assertApiSuccess(parsed, "Failed to update profile");

      await updateSession({ name });
      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Something went wrong",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-4"
        style={{ backgroundColor: "rgba(10,35,66,0.05)", border: "1px solid rgba(10,35,66,0.1)" }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#C9A84C" }}>Account Center</p>
          <p className="text-sm font-medium text-gray-700">Manage profile details, role visibility, and listing credits.</p>
        </div>
        <span
          className="rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: "rgba(201,168,76,0.12)", color: "#8B6914" }}
        >
          {user?.role ?? "USER"}
        </span>
      </div>

      <DashboardPageHeader
        title="Profile Settings"
        description="Manage your account information."
      />

      {/* Profile info */}
      <div className="rounded-xl border bg-white p-6 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
        <h3 className="mb-0.5 font-semibold" style={{ color: "#0A2342" }}>Personal Profile</h3>
        <p className="mb-5 text-xs text-gray-400">Keep your account details accurate for better lead trust.</p>

        {/* Avatar */}
        <div className="flex items-center gap-4 rounded-lg p-4 mb-5" style={{ backgroundColor: "#F4F1EC" }}>
          <Avatar className="h-16 w-16">
            <AvatarImage src={user?.image ?? ""} alt={user?.name ?? ""} />
            <AvatarFallback
              className="text-lg font-bold text-white"
              style={{ backgroundColor: "#0A2342" }}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold" style={{ color: "#0A2342" }}>{user?.name ?? "User"}</p>
            <p className="text-sm text-gray-400">{user?.email ?? ""}</p>
            <span
              className="mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: "rgba(201,168,76,0.12)", color: "#8B6914" }}
            >
              {user?.role ?? "USER"}
            </span>
          </div>
        </div>

        <Separator className="mb-5" />

        {/* Name field */}
        <div className="mb-4 space-y-1.5">
          <Label htmlFor="name" className="text-sm font-medium text-gray-700">Full Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="h-11"
          />
        </div>

        {/* Email (read only) */}
        <div className="mb-5 space-y-1.5">
          <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email</Label>
          <Input
            id="email"
            value={user?.email ?? ""}
            disabled
            className="h-11 bg-gray-50"
          />
          <p className="text-xs text-gray-400">Email cannot be changed.</p>
        </div>

        {/* Status message */}
        {message && (
          <p
            role={message.type === "error" ? "alert" : "status"}
            aria-live={message.type === "error" ? "assertive" : "polite"}
            className={`mb-4 rounded-lg px-4 py-3 text-sm ${
              message.type === "success"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border border-red-200 bg-red-50 text-red-600"
            }`}
          >
            {message.text}
          </p>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="h-11 rounded-lg px-6 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          style={{ backgroundColor: "#0A2342" }}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Credits section */}
      <div className="rounded-xl border bg-white p-6 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
        <h3 className="mb-0.5 font-semibold" style={{ color: "#0A2342" }}>Credits</h3>
        <p className="mb-4 text-xs text-gray-400">Your credit balance for listings and promotions.</p>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold" style={{ color: "#C9A84C" }}>{user?.credits ?? 0}</p>
            <p className="text-sm text-gray-400">Available credits</p>
          </div>
          <Link
            href="/checkout"
            className="rounded-lg border px-4 py-2 text-sm font-semibold transition hover:bg-gray-50"
            style={{ borderColor: "#0A2342", color: "#0A2342" }}
          >
            Buy Credits
          </Link>
        </div>
      </div>
    </div>
  );
}
