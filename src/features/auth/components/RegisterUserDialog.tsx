import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { PasswordField } from "../../../components/ui/PasswordField";
import { TextField } from "../../../components/ui/TextField";
import { apiErrorMessage } from "../../../shared/api/apiData";
import { authApi } from "../api/authApi";

type RegisterUserDialogProps = {
  onRegistered: () => void;
  onClose: () => void;
};

export function RegisterUserDialog({ onRegistered, onClose }: RegisterUserDialogProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  function close() {
    if (!pending) onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const email = String(fields.get("email") ?? "").trim();
    const phone = String(fields.get("phone") ?? "").trim();
    const address = String(fields.get("address") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    const confirmPassword = String(fields.get("confirmPassword") ?? "");

    if (!name || !email || !phone || !password) {
      setError("كمّل الحقول المطلوبة.");
      return;
    }
    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين.");
      return;
    }

    setPending(true);
    setError("");
    try {
      await authApi.register({ name, email, phone, address: address || undefined, password, confirmPassword });
    } catch (error) {
      setError(apiErrorMessage(error, "تعذّر تسجيل المستخدم."));
      return;
    } finally {
      setPending(false);
    }
    onRegistered();
    onClose();
  }

  return (
    <Modal title="تسجيل مستخدم" onClose={close}>
      <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
        <fieldset disabled={pending} className="space-y-4">
          <TextField label="الاسم" name="name" autoComplete="off" required />
          <TextField label="البريد الإلكتروني" name="email" type="email" dir="ltr" autoComplete="off" required />
          <TextField label="رقم الهاتف" name="phone" type="tel" dir="ltr" autoComplete="off" required />
          <TextField label="العنوان (اختياري)" name="address" autoComplete="off" />
          <PasswordField label="كلمة المرور" name="password" autoComplete="new-password" required />
          <PasswordField label="تأكيد كلمة المرور" name="confirmPassword" autoComplete="new-password" required />
        </fieldset>
        {error && <p role="alert" className="text-error-foreground">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={pending}>إلغاء</Button>
          <Button type="submit" disabled={pending}>{pending ? "جارٍ التسجيل…" : "تسجيل المستخدم"}</Button>
        </div>
      </form>
    </Modal>
  );
}
