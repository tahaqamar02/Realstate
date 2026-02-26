import { ReactNode } from "react";

type DashboardPageHeaderProps = {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
};

export default function DashboardPageHeader({
  title,
  description,
  action,
  className,
}: DashboardPageHeaderProps) {
  const defaultClassName = action
    ? "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
    : undefined;

  return (
    <div className={className ?? defaultClassName}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "#0A2342" }}>{title}</h1>
        <p className="text-sm text-gray-400">{description}</p>
      </div>
      {action}
    </div>
  );
}
