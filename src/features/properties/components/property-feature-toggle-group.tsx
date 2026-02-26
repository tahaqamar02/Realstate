import { PROPERTY_FEATURE_TOGGLE_FIELDS } from "@/lib/property-form-options";
import { type PropertyFeatureToggleKey, type PropertyFeatureToggles } from "@/lib/property-form-types";

type PropertyFeatureToggleGroupProps = {
  values: PropertyFeatureToggles;
  onToggle: (key: PropertyFeatureToggleKey, checked: boolean) => void;
  className?: string;
};

export default function PropertyFeatureToggleGroup({
  values,
  onToggle,
  className,
}: PropertyFeatureToggleGroupProps) {
  return (
    <div className={className ?? "grid gap-3 sm:grid-cols-3"}>
      {PROPERTY_FEATURE_TOGGLE_FIELDS.map((field) => (
        <label key={field.key} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={values[field.key]}
            onChange={(event) => onToggle(field.key, event.target.checked)}
          />
          {field.label}
        </label>
      ))}
    </div>
  );
}
