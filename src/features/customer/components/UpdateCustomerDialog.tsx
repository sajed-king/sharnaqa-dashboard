import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { TextField } from "../../../components/ui/TextField";
import { apiErrorMessage } from "../../../shared/api/apiData";

import type {
  Customer,
  CustomerUpdateValues,
} from "../types/customer";

type UpdateCustomerDialogProps = {
  customer: Customer;

  onSave: (
    values: CustomerUpdateValues,
  ) => void | Promise<void>;

  onClose: () => void;
};

export function UpdateCustomerDialog({
  customer,
  onSave,
  onClose,
}: UpdateCustomerDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleClose() {
    if (!isSubmitting) {
      onClose();
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);

    const values: CustomerUpdateValues = {
      name: String(formData.get("name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
    };

    if (!values.name) {
      setError("يرجى إدخال اسم الحساب.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await onSave(values);

      onClose();
    } catch (error) {
      setError(
        apiErrorMessage(error, "تعذّر تحديث بيانات الحساب."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title="تعديل بيانات الحساب"
      onClose={handleClose}
    >
      <form
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        className="space-y-6"
      >
        <div className="flex items-center justify-between gap-4 rounded-control bg-surface-hover px-4 py-3">
          <span className="text-body text-muted">
            رقم الحساب
          </span>

          <bdi
            dir="ltr"
            className="text-body font-semibold text-heading"
          >
            {customer.id}
          </bdi>
        </div>

        <fieldset
          disabled={isSubmitting}
          className="space-y-4"
        >
          <TextField
            label="الاسم"
            name="name"
            defaultValue={customer.name}
            placeholder="أدخل الاسم"
            autoComplete="name"
            required
            pattern=".*\S.*"
          />

          <TextField
            label="البريد الإلكتروني"
            type="email"
            dir="ltr"
            defaultValue={customer.email ?? ""}
            placeholder="name@example.com"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            readOnly
          />

          <TextField
            label="رقم الهاتف"
            name="phone"
            type="tel"
            dir="ltr"
            defaultValue={customer.phone ?? ""}
            placeholder="+963"
            autoComplete="tel"
          />

          <TextField
            label="العنوان"
            name="address"
            defaultValue={customer.address ?? ""}
            placeholder="أدخل عنوان الزبون"
            autoComplete="street-address"
          />
        </fieldset>

        {error && (
          <p
            role="alert"
            className="rounded-control bg-error-bg px-4 py-3 text-body text-error-foreground"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-outline pt-5">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            تراجع
          </Button>

          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "جارٍ الحفظ…"
              : "حفظ التغييرات"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
