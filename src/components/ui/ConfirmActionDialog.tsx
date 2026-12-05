import { useState } from "react";

import { apiErrorMessage } from "../../shared/api/apiData";
import { Button } from "./Button";
import { Modal } from "./Modal";

type ConfirmActionDialogProps = {
  title: string;
  description: string;
  actionLabel?: string;
  variant?: "primary" | "danger";
  onConfirm: () => Promise<void>;
  onClose: () => void;
};

export function ConfirmActionDialog({
  title,
  description,
  actionLabel = "تأكيد",
  variant = "danger",
  onConfirm,
  onClose,
}: ConfirmActionDialogProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      setError(apiErrorMessage(error, "تعذّر تنفيذ العملية. حاول مجدداً."));
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal title={title} onClose={() => { if (!pending) onClose(); }}>
      <p className="text-muted">{description}</p>
      {error && <p role="alert" className="mt-3 text-error-foreground">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" disabled={pending} onClick={onClose}>إلغاء</Button>
        <Button variant={variant} disabled={pending} onClick={confirm}>
          {pending ? "جارٍ التنفيذ…" : actionLabel}
        </Button>
      </div>
    </Modal>
  );
}
