import Link from "next/link";
import { ReactNode } from "react";

import { Button } from "@/components/ui/button";

type FilterFormActionsProps = {
  resetHref: string;
  className?: string;
  pageValue?: number;
  applyLabel?: string;
  resetLabel?: string;
  applyIcon?: ReactNode;
  applyVariant?: "default" | "outline" | "secondary" | "ghost";
  resetVariant?: "default" | "outline" | "secondary" | "ghost";
  applyButtonClassName?: string;
  resetButtonClassName?: string;
};

export default function FilterFormActions({
  resetHref,
  className,
  pageValue = 1,
  applyLabel = "Apply",
  resetLabel = "Reset",
  applyIcon,
  applyVariant = "outline",
  resetVariant = "ghost",
  applyButtonClassName = "flex-1",
  resetButtonClassName,
}: FilterFormActionsProps) {
  return (
    <div className={className ?? "flex gap-2"}>
      <input type="hidden" name="page" value={String(pageValue)} />
      <Button type="submit" variant={applyVariant} className={applyButtonClassName}>
        {applyIcon}
        {applyLabel}
      </Button>
      <Button type="button" variant={resetVariant} className={resetButtonClassName} asChild>
        <Link href={resetHref}>{resetLabel}</Link>
      </Button>
    </div>
  );
}