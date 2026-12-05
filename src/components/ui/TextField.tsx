import { useId } from "react";
import type { ComponentPropsWithoutRef } from "react";

type TextFieldProps = ComponentPropsWithoutRef<"input"> & {
  label: string;
};

export function TextField({
  id,
  label,
  className = "",
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-2 block text-body font-medium text-heading"
      >
        {label}
      </label>

      <input
        {...props}
        id={inputId}
        className={[
          "h-11 w-full rounded-control",
          "border border-outline bg-surface",
          "px-3 text-body text-heading",
          "placeholder:text-muted",
          "focus-visible:border-primary",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        ].join(" ")}
      />
    </div>
  );
}