import { Search } from "lucide-react";
import { useId } from "react";
import type { ComponentPropsWithoutRef } from "react";

type SearchInputProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "type"
> & {
  label?: string;
};

export function SearchInput({
  id,
  label = "بحث",
  placeholder = "ابحث...",
  className = "",
  ...props
}: SearchInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      <Search
        aria-hidden="true"
        size={20}
        strokeWidth={1.8}
        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted"
      />

      <input
        {...props}
        id={inputId}
        type="search"
        placeholder={placeholder}
        className={[
          "h-11 w-full rounded-control",
          "border border-outline bg-surface",
          "ps-10 pe-3 text-start text-body text-heading",
          "placeholder:text-muted",
          "transition-colors",
          "focus-visible:border-primary",
          "focus-visible:outline-2 focus-visible:outline-offset-2",
          "focus-visible:outline-focus",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        ].join(" ")}
      />
    </div>
  );
}