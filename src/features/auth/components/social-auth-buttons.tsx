"use client";

import { signIn } from "next-auth/react";

import { Button } from "@/components/ui/button";

export function SocialAuthButtons() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Button type="button" variant="outline" className="w-full" onClick={() => signIn("google", { callbackUrl: "/dashboard" })}>
        Continue with Google
      </Button>
      <Button type="button" variant="outline" className="w-full" onClick={() => signIn("facebook", { callbackUrl: "/dashboard" })}>
        Continue with Facebook
      </Button>
    </div>
  );
}
