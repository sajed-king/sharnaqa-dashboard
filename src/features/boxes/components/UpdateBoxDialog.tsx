import { useState } from "react";
import type { FormEvent } from "react";

import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";

import { apiErrorMessage } from "../../../shared/api/apiData";
import { canEditBoxItems, getBoxStatusAppearance } from "../data/BoxStatusData";

import type {
  BoxClothingChoice,
  BoxPreview,
  UpdateBoxItemsRequest,
} from "../types/BoxesReview";

type UpdateBoxDialogProps = {
  box: BoxPreview;

  // تتضمن القطع الحالية والقطع المتاحة للإضافة.
  clothingItems: readonly BoxClothingChoice[];

  // الحد المسموح من باقة الاشتراك.
  maxItems?: number;

  onUpdate: (
    boxId: number,
    values: UpdateBoxItemsRequest,
  ) => void | Promise<void>;

  onClose: () => void;
};

export function UpdateBoxDialog({
  box,
  clothingItems,
  maxItems,
  onUpdate,
  onClose,
}: UpdateBoxDialogProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>(
    () =>
      Array.from(
        new Set(
          box.boxItems.map((item) => item.clothingItemId),
        ),
      ),
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const appearance = getBoxStatusAppearance(box.status);

  const canEdit = canEditBoxItems(box.status);

  const originalIds = box.boxItems.map(
    (item) => item.clothingItemId,
  );

  const hasChanges =
    selectedIds.length !== originalIds.length ||
    selectedIds.some((id) => !originalIds.includes(id));
  const hasUnavailableItem = selectedIds.some((id) => !clothingItems.some((item) => item.id === id));

  function toggleItem(itemId: number) {
    setSelectedIds((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    );

    setError("");
  }

  function handleClose() {
    if (!isSubmitting) {
      onClose();
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!canEdit || !hasChanges || isSubmitting) return;

    if (!selectedIds.length || hasUnavailableItem) {
      setError("اختر قطعة واحدة على الأقل من القائمة.");
      return;
    }

    if (maxItems !== undefined && selectedIds.length > maxItems) {
      setError(
        `الباقة تسمح بحد أقصى ${maxItems} قطع.`,
      );
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await onUpdate(box.id, {
        clothingItemIds: [...selectedIds],
      });

      onClose();
    } catch (error) {
      setError(
        apiErrorMessage(error, "تعذّر تحديث محتويات البوكس."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title="تعديل محتويات البوكس"
      onClose={handleClose}
    >
      <form
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        className="space-y-6"
      >
        <dl className="rounded-control border border-outline bg-surface-hover px-4">
          <div className="flex justify-between gap-4 border-b border-outline py-3">
            <dt className="text-muted">
              رقم البوكس
            </dt>

            <dd className="font-semibold">
              <bdi dir="ltr">#{box.id}</bdi>
            </dd>
          </div>

          <div className="flex justify-between gap-4 border-b border-outline py-3">
            <dt className="text-muted">
              رقم الاشتراك
            </dt>

            <dd>
              <bdi dir="ltr">#{box.subscriptionId}</bdi>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-muted">
              الحالة الحالية
            </dt>

            <dd>
              <Badge variant={appearance.variant}>
                {appearance.label}
              </Badge>
            </dd>
          </div>
        </dl>

        {canEdit ? (
          <fieldset
            disabled={isSubmitting}
            className="space-y-3"
          >
            <legend className="mb-3 font-medium text-heading">
              قطع الملابس
            </legend>

            <p className="text-caption text-muted">
              المحدد: {selectedIds.length}
              {maxItems !== undefined && ` — الحد الأقصى: ${maxItems}`}
            </p>

            <div className="max-h-64 overflow-y-auto rounded-control border border-outline p-2">
              {clothingItems.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-3 rounded-control p-3 hover:bg-surface-hover"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(item.id)}
                    disabled={maxItems !== undefined && selectedIds.length >= maxItems && !selectedIds.includes(item.id)}
                    onChange={() => toggleItem(item.id)}
                    className="size-4 accent-primary"
                  />

                  <span className="flex-1 text-body">
                    {item.name}
                    {item.size && <> · <bdi>{item.size}</bdi></>}
                  </span>

                  <bdi dir="ltr" className="text-caption text-muted">
                    #{item.id}
                  </bdi>
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="rounded-control bg-warning-bg px-4 py-3 text-body text-warning-foreground">
            يمكن تعديل المحتويات عندما يكون البوكس قيد
            التجهيز فقط.
          </p>
        )}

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
            onClick={handleClose}
            disabled={isSubmitting}
          >
            إغلاق
          </Button>

          {canEdit && (
            <Button
              type="submit"
              disabled={isSubmitting || !hasChanges || !selectedIds.length || hasUnavailableItem ||
                (maxItems !== undefined && selectedIds.length > maxItems)}
            >
              {isSubmitting
                ? "جارٍ الحفظ…"
                : "حفظ التغييرات"}
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}
