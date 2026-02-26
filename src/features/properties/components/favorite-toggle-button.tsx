"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";

import { assertApiSuccess, parseApiResponse } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type FavoriteToggleButtonProps = {
  propertyId: string;
  initialFavorited: boolean;
  isAuthenticated: boolean;
  showLabel?: boolean;
  refreshOnSuccess?: boolean;
  className?: string;
};

export function FavoriteToggleButton({
  propertyId,
  initialFavorited,
  isAuthenticated,
  showLabel = false,
  refreshOnSuccess = false,
  className,
}: FavoriteToggleButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [isPending, startTransition] = useTransition();

  const onToggle = () => {
    if (!isAuthenticated) {
      const callbackUrl = encodeURIComponent(pathname || "/search");
      router.push(`/login?callbackUrl=${callbackUrl}`);
      return;
    }

    startTransition(() => {
      void (async () => {
        try {
          const method = favorited ? "DELETE" : "POST";
          const response = await fetch(`/api/favorites/${propertyId}`, {
            method,
          });

          const payload = await parseApiResponse<{ favorited: boolean }>(response);
          const data = assertApiSuccess(payload, "Unable to update favorites");

          setFavorited(data.favorited);

          if (refreshOnSuccess) {
            router.refresh();
          }
        } catch {
          return;
        }
      })();
    });
  };

  return (
    <Button
      type="button"
      variant={showLabel ? "outline" : "secondary"}
      size={showLabel ? "sm" : "icon-sm"}
      onClick={onToggle}
      disabled={isPending}
      className={className}
      aria-label={favorited ? "Remove from favorites" : "Save to favorites"}
      title={favorited ? "Remove from favorites" : "Save to favorites"}
    >
      <Heart
        className={cn("h-4 w-4", favorited ? "fill-current text-foreground" : "text-muted-foreground")}
      />
      {showLabel ? <span>{favorited ? "Saved" : "Save"}</span> : null}
    </Button>
  );
}