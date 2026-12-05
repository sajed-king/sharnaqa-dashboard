import type { ComponentPropsWithoutRef } from "react";

type BadgeVariant =
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "neutral";

type BadgeProps = ComponentPropsWithoutRef<"span"> & {
  variant?: BadgeVariant;
};

const variantClasses: Record<BadgeVariant, string> = {
  info:
    "bg-info-bg text-info-foreground",

  success:
    "bg-success-bg text-success-foreground",

  warning:
    "bg-warning-bg text-warning-foreground",

  danger:
    "bg-error-bg text-error-foreground",

  neutral:
    "bg-neutral-bg text-neutral-foreground",
};

export function Badge({
  variant = "info",
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={[
        "inline-flex items-center justify-center",
        "rounded-full px-3 py-1",
        "text-caption font-medium",
        variantClasses[variant],
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}