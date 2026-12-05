import { ChevronDown } from "lucide-react";
import { useId } from "react";
import type { ComponentPropsWithoutRef } from "react";

type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type SelectFieldProps = Omit<
  ComponentPropsWithoutRef<"select">,
  "children" | "multiple" | "size"
> & {
  label: string;
  options: readonly SelectOption[];
  emptyLabel?: string;
};

export function SelectField({
  id,
  label,
  options,
  emptyLabel = "الكل",
  className = "",
  ...props
}: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className="w-full">
      <label
        htmlFor={selectId}
        className="mb-2 block text-body font-medium text-heading"
      >
        {label}
      </label>

      <div className="relative">
        <select
          {...props}
          id={selectId}
          className={[
            "h-11 w-full appearance-none rounded-control",
            "border border-outline bg-surface",
            "ps-3 pe-10 text-start text-body text-heading",
            "transition-colors",
            "focus-visible:border-primary",
            "focus-visible:outline-2 focus-visible:outline-offset-2",
            "focus-visible:outline-focus",
            "disabled:cursor-not-allowed disabled:opacity-50",
            className,
          ].join(" ")}
        >
          <option value="">
            {emptyLabel}
          </option>

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          aria-hidden="true"
          size={18}
          strokeWidth={1.8}
          className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted"
        />
      </div>
    </div>
  );
}