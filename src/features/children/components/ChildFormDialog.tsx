import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { TextField } from "../../../components/ui/TextField";
import { apiErrorMessage } from "../../../shared/api/apiData";

import type {
  Child,
  ChildFormValues,
} from "../types/child";

type ChildFormDialogProps = {
  child?: Child;

  onSave: (
    values: ChildFormValues,
  ) => void | Promise<void>;

  onClose: () => void;
};

export function ChildFormDialog({
  child,
  onSave,
  onClose,
}: ChildFormDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(child);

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

    const name = String(formData.get("name") ?? "").trim();

    const birthDate = String(
      formData.get("birthDate") ?? "",
    );

    const heightText = String(
      formData.get("height") ?? "",
    ).trim();

    const height = Number(heightText);

    const style = String(formData.get("style") ?? "").trim();
    const colors = [
      ...new Set(
        String(formData.get("colors") ?? "")
          .split(/[,،]/)
          .map((color) => color.trim())
          .filter(Boolean),
      ),
    ];

    if (!name || !birthDate) {
      setError("يرجى إدخال الاسم وتاريخ الميلاد.");
      return;
    }

    if (
      heightText === "" ||
      !Number.isFinite(height) ||
      height < 0
    ) {
      setError("يرجى إدخال طول صحيح وغير سالب.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    const stylePrefs = {
      ...(style ? { style } : {}),
      ...(colors.length > 0 ? { colors } : {}),
    };

    try {
      await onSave({
        name,
        birthDate,
        height,
        stylePrefs: style || colors.length > 0 || child?.stylePrefs ? stylePrefs : undefined,
      });

      onClose();
    } catch (error) {
      setError(apiErrorMessage(error, "تعذّر حفظ البيانات. حاول مجدداً."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEditing ? "تعديل بيانات الطفل" : "إضافة طفل"}
      onClose={handleClose}
    >
      <form
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        className="space-y-6"
      >
        <fieldset
          disabled={isSubmitting}
          className="space-y-4"
        >
          <TextField
            label="اسم الطفل"
            name="name"
            defaultValue={child?.name ?? ""}
            placeholder="أدخل اسم الطفل"
            required
            pattern=".*\S.*"
          />

          <TextField
            label="تاريخ الميلاد"
            name="birthDate"
            type="date"
            dir="ltr"
            defaultValue={child?.birthDate.slice(0, 10) ?? ""}
            required
          />

          <TextField
            label="الطول بالسنتيمتر"
            name="height"
            type="number"
            dir="ltr"
            min="0"
            step="any"
            defaultValue={child?.height ?? ""}
            placeholder="مثلاً 120"
            required
          />

          <TextField
            label="نمط الملابس المفضّل (اختياري)"
            name="style"
            defaultValue={child?.stylePrefs?.style ?? ""}
            placeholder="مثلاً رياضي"
          />

          <TextField
            label="الألوان المفضّلة (اختياري)"
            name="colors"
            defaultValue={child?.stylePrefs?.colors?.join("، ") ?? ""}
            placeholder="مثلاً أزرق، أخضر"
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
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={handleClose}
          >
            إلغاء
          </Button>

          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "جارٍ الحفظ…"
              : isEditing
                ? "حفظ التغييرات"
                : "إضافة الطفل"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
