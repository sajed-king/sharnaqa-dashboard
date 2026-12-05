import type {
  ComponentPropsWithoutRef,
  ReactNode,
} from "react";

type PageHeaderProps = Omit<
  ComponentPropsWithoutRef<"header">,
  "children"
> & {
  title: string;
  description?: string;
  actions?: ReactNode;
};

export function PageHeader({
  title,
  description,
  actions,
  className = "",
  ...props
}: PageHeaderProps) {
  return (
    <header
      {...props}
      className={[
        "flex flex-col gap-4",
        "sm:flex-row sm:items-center sm:justify-between",
        className,
      ].join(" ")}
    >
      <div className="min-w-0">
        <h1 className="text-page-title text-heading">
          {title}
        </h1>

        {description && (
          <p className="mt-2 text-body text-muted">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}