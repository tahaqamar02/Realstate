import Link from "next/link";
import { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type EmptyStateCardProps = {
  icon: ReactNode;
  title?: string;
  description: string;
  descriptionClassName?: string;
  wrapInCard?: boolean;
  actionLabel?: string;
  actionHref?: string;
  actionVariant?: "default" | "outline" | "secondary" | "ghost";
};

export default function EmptyStateCard({
  icon,
  title,
  description,
  descriptionClassName,
  wrapInCard = true,
  actionLabel,
  actionHref,
  actionVariant = "default",
}: EmptyStateCardProps) {
  const content = (
    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4">{icon}</div>
      {title ? <h3 className="text-lg font-semibold">{title}</h3> : null}
      <p className={`${title ? "mt-1" : ""} text-sm text-muted-foreground ${descriptionClassName ?? ""}`.trim()}>{description}</p>
      {actionLabel && actionHref ? (
        <Button className="mt-4" variant={actionVariant} asChild>
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      ) : null}
    </CardContent>
  );

  if (!wrapInCard) {
    return content;
  }

  return (
    <Card>
      {content}
    </Card>
  );
}
