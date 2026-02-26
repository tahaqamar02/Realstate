import Link from "next/link";

import { Button } from "@/components/ui/button";

type PaginationControlsProps = {
  page: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
  prevHref: string;
  nextHref: string;
};

export default function PaginationControls({
  page,
  totalPages,
  hasPrev,
  hasNext,
  prevHref,
  nextHref,
}: PaginationControlsProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      <Button variant="outline" disabled={!hasPrev} asChild={hasPrev}>
        {hasPrev ? <Link href={prevHref}>Previous</Link> : <span>Previous</span>}
      </Button>
      <span className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <Button variant="outline" disabled={!hasNext} asChild={hasNext}>
        {hasNext ? <Link href={nextHref}>Next</Link> : <span>Next</span>}
      </Button>
    </div>
  );
}