import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type RowActionsMenuProps = {
  label: string;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function RowActionsMenu({
  label,
  onView,
  onEdit,
  onDelete,
}: RowActionsMenuProps) {
  const menuId = useId();

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function closeMenu() {
      menuRef.current?.hidePopover();
    }

    window.addEventListener("resize", closeMenu);
    window.addEventListener("scroll", closeMenu, true);

    return () => {
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
    };
  }, [isOpen]);

  const actions = [
    {
      label: "عرض التفاصيل",
      icon: Eye,
      onSelect: onView,
      danger: false,
    },
    {
      label: "تعديل",
      icon: Pencil,
      onSelect: onEdit,
      danger: false,
    },
    {
      label: "حذف",
      icon: Trash2,
      onSelect: onDelete,
      danger: true,
    },
  ];

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={menuId}
        aria-label={`إجراءات ${label}`}
        className={[
          "inline-flex h-9 w-11 items-center justify-center",
          "rounded-control border border-outline",
          "bg-surface text-heading transition-colors",
          "hover:bg-surface-hover",
        ].join(" ")}
      >
        <MoreHorizontal aria-hidden="true" size={22} />
      </button>

      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        role="group"
        aria-label={`إجراءات ${label}`}
        dir="rtl"
        onToggle={(event) => {
          setIsOpen(event.newState === "open");
        }}
        onBeforeToggle={(event) => {
          if (event.newState !== "open") return;

          const trigger = triggerRef.current;
          if (!trigger) return;

          const rect = trigger.getBoundingClientRect();

          const left = Math.max(
            8,
            Math.min(rect.left, window.innerWidth - 216),
          );

          const top =
            rect.bottom + 154 < window.innerHeight
              ? rect.bottom + 6
              : Math.max(8, rect.top - 154);

          event.currentTarget.style.left = `${left}px`;
          event.currentTarget.style.top = `${top}px`;
        }}
        className={[
          "fixed inset-auto m-0 w-52 max-w-[calc(100vw-16px)]",
          "rounded-card border border-outline",
          "bg-surface p-1.5 text-heading shadow-lg",
        ].join(" ")}
      >
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.label}
              type="button"
              onClick={() => {
                menuRef.current?.hidePopover();
                action.onSelect();
              }}
              className={[
                "flex h-11 w-full items-center gap-3",
                "rounded-control px-3 text-start text-body",
                "transition-colors hover:bg-surface-hover",
                action.danger ? "text-danger" : "text-heading",
              ].join(" ")}
            >
              <Icon
                aria-hidden="true"
                size={19}
                strokeWidth={1.8}
              />

              {action.label}
            </button>
          );
        })}
      </div>
    </>
  );
}