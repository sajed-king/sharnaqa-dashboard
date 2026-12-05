import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const startPage = Math.max(
    1,
    Math.min(page - 2, totalPages - 4),
  );

  const pages = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => startPage + index,
  );

  const buttonClassName = [
    "inline-flex size-10 items-center justify-center",
    "rounded-control border border-outline",
    "bg-surface text-heading transition-colors",
    "hover:bg-surface-hover",
    "disabled:pointer-events-none disabled:opacity-40",
  ].join(" ");

  return (
    <nav
      aria-label="صفحات الاشتراكات"
      className="flex items-center justify-center gap-2"
      dir="rtl"
    >
      <button
        type="button"
        aria-label="الصفحة السابقة"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
        className={buttonClassName}
      >
        <ChevronRight aria-hidden="true" size={20} />
      </button>

      {pages.map((pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          aria-label={`الصفحة ${pageNumber}`}
          aria-current={pageNumber === page ? "page" : undefined}
          onClick={() => onPageChange(pageNumber)}
          className={[
            "inline-flex size-10 items-center justify-center",
            "rounded-control text-body transition-colors",
            pageNumber === page
              ? "bg-primary text-primary-foreground"
              : "text-heading hover:bg-surface-hover",
          ].join(" ")}
        >
          {pageNumber}
        </button>
      ))}

      <button
        type="button"
        aria-label="الصفحة التالية"
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
        className={buttonClassName}
      >
        <ChevronLeft aria-hidden="true" size={20} />
      </button>
    </nav>
  );
}