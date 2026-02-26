import { ChangeEventHandler } from "react";

export type SelectOption = {
  value: string;
  label: string;
};

type LabeledSelectFieldProps = {
  id: string;
  name: string;
  label?: string;
  defaultValue?: string;
  value?: string;
  onChange?: ChangeEventHandler<HTMLSelectElement>;
  options: SelectOption[];
  className?: string;
  selectClassName?: string;
};

export default function LabeledSelectField({
  id,
  name,
  label,
  defaultValue,
  value,
  onChange,
  options,
  className,
  selectClassName,
}: LabeledSelectFieldProps) {
  return (
    <div className={className ?? "space-y-1"}>
      {label ? (
        <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
          {label}
        </label>
      ) : null}
      <select
        id={id}
        name={name}
        defaultValue={defaultValue}
        value={value}
        onChange={onChange}
        className={`h-9 w-full rounded-md border border-input bg-background px-2 text-sm ${selectClassName ?? ""}`.trim()}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
