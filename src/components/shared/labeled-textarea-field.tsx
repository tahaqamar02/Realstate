import { ChangeEventHandler } from "react";

import { Label } from "@/components/ui/label";

type LabeledTextareaFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: ChangeEventHandler<HTMLTextAreaElement>;
  rows?: number;
  placeholder?: string;
  className?: string;
  textareaClassName?: string;
};

export default function LabeledTextareaField({
  id,
  label,
  value,
  onChange,
  rows = 4,
  placeholder,
  className,
  textareaClassName,
}: LabeledTextareaFieldProps) {
  return (
    <div className={className ?? "space-y-2"}>
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        rows={rows}
        className={`flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ${textareaClassName ?? ""}`.trim()}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  );
}
