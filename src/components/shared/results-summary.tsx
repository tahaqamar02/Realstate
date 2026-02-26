type ResultsSummaryProps = {
  skip: number;
  shownCount: number;
  totalCount: number;
  itemLabel: string;
};

export default function ResultsSummary({
  skip,
  shownCount,
  totalCount,
  itemLabel,
}: ResultsSummaryProps) {
  return (
    <p className="text-sm text-gray-400">
      Showing {skip + 1}–{Math.min(skip + shownCount, totalCount)} of {totalCount} {itemLabel}
    </p>
  );
}
