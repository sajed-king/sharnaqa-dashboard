import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { TextField } from "../../../components/ui/TextField";
import { apiErrorMessage } from "../../../shared/api/apiData";
import { paymentApi } from "../services/PaymentApi";

type MockTopUpDialogProps = {
  onConfirmed: () => void;
  onClose: () => void;
};

export function MockTopUpDialog({ onConfirmed, onClose }: MockTopUpDialogProps) {
  const [payment, setPayment] = useState<{ id: string | number; amount: number } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const attempt = useRef<{ amount: number; key: string } | null>(null);

  function close() {
    if (!pending) onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError("");

    if (payment) {
      setPending(true);
      try {
        await paymentApi.confirmMockTopUp(payment.id);
      } catch (error) {
        setError(apiErrorMessage(error, "تعذّر تأكيد الشحن التجريبي."));
        setPending(false);
        return;
      }
      onConfirmed();
      onClose();
      return;
    }

    const amount = Number(new FormData(event.currentTarget).get("amount"));
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("أدخل مبلغاً أكبر من صفر.");
      return;
    }
    if (attempt.current?.amount !== amount) {
      attempt.current = { amount, key: crypto.randomUUID() };
    }

    setPending(true);
    try {
      const id = await paymentApi.createMockTopUp(amount, attempt.current.key);
      setPayment({ id, amount });
    } catch (error) {
      setError(apiErrorMessage(error, "تعذّر بدء الشحن التجريبي."));
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal title="شحن تجريبي للمحفظة" onClose={close}>
      <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
        {payment ? (
          <p className="text-body">تأكيد شحن تجريبي بمبلغ <bdi>{payment.amount}</bdi> إلى محفظة الحساب؟</p>
        ) : (
          <TextField label="المبلغ" name="amount" type="number" min="0.01" step="0.01"
            disabled={pending} required />
        )}
        {error && <p role="alert" className="text-error-foreground">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={pending}>إلغاء</Button>
          <Button type="submit" disabled={pending}>
            {pending ? "جارٍ التنفيذ…" : payment ? "تأكيد الشحن التجريبي" : "متابعة"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
