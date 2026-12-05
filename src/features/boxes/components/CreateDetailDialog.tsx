import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { SelectField } from "../../../components/ui/SelectField";
import { apiErrorMessage } from "../../../shared/api/apiData";

import type {
  BoxClothingChoice,
  CreateBoxRequest,
} from "../types/BoxesReview";

type CreateBoxDialogProps = {
  subscriptionOptions: readonly {
    value: string;
    label: string;
    maxItems: number;
  }[];

  clothingItems: readonly BoxClothingChoice[];

  onCreate: (
    values: CreateBoxRequest,
  ) => void | Promise<void>;

  onClose: () => void;
};

export function CreateBoxDialog({
  subscriptionOptions,
  clothingItems,
  onCreate,
  onClose,
}: CreateBoxDialogProps) {
  const [subscriptionId, setSubscriptionId] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const subscription = subscriptionOptions.find((option) => option.value === subscriptionId);
  const maxItems = subscription?.maxItems;
  const hasUnavailableItem = selectedIds.some((id) => !clothingItems.some((item) => item.id === id));

  function toggleItem(itemId: number) {
    setSelectedIds((currentIds) =>
      currentIds.includes(itemId)
        ? currentIds.filter((id) => id !== itemId)
        : [...currentIds, itemId],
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

    if (isSubmitting) return;

    if (!subscription) {
      setError("يرجى اختيار اشتراك صحيح.");
      return;
    }

    if (selectedIds.length === 0) {
      setError("يرجى اختيار قطعة ملابس واحدة على الأقل.");
      return;
    }

    if (hasUnavailableItem || selectedIds.length > subscription.maxItems) {
      setError("راجع القطع المختارة والحد المسموح في الباقة.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await onCreate({
        subscriptionId: Number(subscription.value),
        clothingItemIds: [...selectedIds],
      });

      onClose();
    } catch (error) {
      setError(
        apiErrorMessage(error, "تعذّر إنشاء البوكس."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title="إضافة بوكس"
      onClose={handleClose}
    >
      <form
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        className="space-y-6"
      >
        <fieldset
          disabled={isSubmitting}
          className="space-y-5"
        >
          <SelectField
            label="الاشتراك"
            name="subscriptionId"
            options={subscriptionOptions}
            emptyLabel="اختر اشتراكاً نشطاً"
            value={subscriptionId}
            required
            onChange={(event) => {
              setSubscriptionId(event.target.value);
              setError("");
            }}
          />

          {subscriptionOptions.length === 0 && (
            <p className="text-body text-muted">
              لا توجد اشتراكات نشطة لإنشاء بوكس.
            </p>
          )}

          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-medium text-heading">
                قطع الملابس
              </h3>

              <span className="text-caption text-muted">
                المحدد: {selectedIds.length}
                {maxItems !== undefined && ` من ${maxItems}`}
              </span>
            </div>

            <div className="max-h-64 space-y-2 overflow-y-auto rounded-control border border-outline p-3">
              {clothingItems.length > 0 ? (
                clothingItems.map((item) => (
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

                    <span className="flex-1 text-body text-heading">
                      {item.name}
                      {item.size && <> · <bdi>{item.size}</bdi></>}
                    </span>

                    <bdi
                      dir="ltr"
                      className="text-caption text-muted"
                    >
                      #{item.id}
                    </bdi>
                  </label>
                ))
              ) : (
                <p className="py-5 text-center text-body text-muted">
                  لا توجد قطع متاحة للاختيار.
                </p>
              )}
            </div>
          </div>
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
            disabled={
              isSubmitting ||
              !subscription ||
              selectedIds.length === 0 ||
              selectedIds.length > subscription.maxItems ||
              hasUnavailableItem
            }
          >
            {isSubmitting
              ? "جارٍ الإنشاء…"
              : "إضافة البوكس"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
