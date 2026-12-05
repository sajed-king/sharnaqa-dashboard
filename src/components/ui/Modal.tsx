import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";

type ModalProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
};

export function Modal({
  title,
  children,
  onClose,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      dir="rtl"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={[
        "fixed inset-0 m-auto",
        "max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-lg",
        "overflow-y-auto rounded-card",
        "border border-outline bg-surface p-6",
        "text-heading shadow-xl",
        "backdrop:bg-heading/35",
      ].join(" ")}
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-section-title">
          {title}
        </h2>

        <button
          type="button"
          aria-label="إغلاق النافذة"
          onClick={onClose}
          className="inline-flex size-9 items-center justify-center rounded-control text-muted hover:bg-surface-hover"
        >
          <X aria-hidden="true" size={20} />
        </button>
      </div>

      {children}
    </dialog>
  );
}