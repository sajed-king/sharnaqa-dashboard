import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { TextField } from "../../../components/ui/TextField";
import { apiErrorMessage } from "../../../shared/api/apiData";
import type { Plan, PlanFormValues } from "../types/Plan";

type PlanFormProps = {
  plan?: Plan;
  onSave: (values: PlanFormValues) => Promise<void>;
  onClose: () => void;
};

export function PlanForm({ plan, onSave, onClose }: PlanFormProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const close = () => { if (!pending) onClose(); };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    if (!name) return;
    setPending(true);
    setError("");
    try {
      await onSave({
        name,
        monthlyPrice: Number(fields.get("monthlyPrice")),
        itemsCount: Number(fields.get("itemsCount")),
        isActive: fields.has("isActive"),
      });
      onClose();
    } catch (error) {
      setError(apiErrorMessage(error, "تعذّر حفظ الباقة."));
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal title={plan ? "تعديل الباقة" : "إضافة باقة"} onClose={close}>
      <form className="space-y-4" onSubmit={submit} aria-busy={pending}>
        <fieldset disabled={pending} className="space-y-4">
          <TextField label="اسم الباقة" name="name" defaultValue={plan?.name} required />
          <TextField label="السعر الشهري" name="monthlyPrice" type="number"
            min="0" step="0.01" defaultValue={plan?.monthlyPrice} required />
          <TextField label="عدد القطع" name="itemsCount" type="number"
            min="1" step="1" defaultValue={plan?.itemsCount} required />
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isActive" defaultChecked={plan?.isActive ?? true} />
            إتاحة الباقة للاشتراك
          </label>
        </fieldset>
        {error && <p role="alert" className="text-error-foreground">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={pending}>إلغاء</Button>
          <Button type="submit" disabled={pending}>{pending ? "جارٍ الحفظ…" : "حفظ"}</Button>
        </div>
      </form>
    </Modal>
  );
}
