import { ChangeEventHandler } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LabeledInputFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
  type?: string;
  className?: string;
  inputClassName?: string;
};

export default function LabeledInputField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  className,
  inputClassName,
}: LabeledInputFieldProps) {
  return (
    <div className={className ?? "space-y-2"}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={inputClassName}
      />
    </div>
  );
}
