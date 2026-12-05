import { useState } from "react";
import type { FormEvent } from "react";

import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { SelectField } from "../../../components/ui/SelectField";

import { apiErrorMessage } from "../../../shared/api/apiData";
import { getSubscriptionStatusAppearance } from "../data/data";

import type {
  Subscription,
  SubscriptionAction,
} from "../types/Subscription";

type UpdateSubscriptionDialogProps = {
  subscription: Subscription;

  onSave: (
    subscriptionId: number,
    action: SubscriptionAction,
  ) => void | Promise<void>;

  onClose: () => void;
};

export function UpdateSubscriptionDialog({
  subscription,
  onSave,
  onClose,
}: UpdateSubscriptionDialogProps) {
  const [action, setAction] =
    useState<SubscriptionAction | "">("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const appearance = getSubscriptionStatusAppearance(subscription.status);

  const actionOptions = [
    ...(subscription.status === "ACTIVE"
      ? [{ value: "pause", label: "إيقاف مؤقت" }]
      : []),

    ...(subscription.status === "PAUSED"
      ? [{ value: "resume", label: "استئناف الاشتراك" }]
      : []),

    ...(subscription.status !== "CANCELLED"
      ? [{ value: "cancel", label: "إلغاء الاشتراك" }]
      : []),
  ];

  function handleClose() {
    if (!isSubmitting) {
      onClose();
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!action || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      await onSave(subscription.id, action);

      onClose();
    } catch (error) {
      setError(
        apiErrorMessage(error, "تعذّر تنفيذ الإجراء. يرجى المحاولة مجدداً."),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title="إدارة حالة الاشتراك"
      onClose={handleClose}
    >
      <form
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        className="space-y-6"
      >
        <div className="space-y-3 rounded-control bg-surface-hover p-4">
          <div className="flex justify-between gap-4">
            <span className="text-muted">
              رقم الاشتراك
            </span>

            <bdi dir="ltr" className="font-semibold">
              {subscription.id}
            </bdi>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-muted">
              الطفل
            </span>

            <span>{subscription.child.name}</span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-muted">
              الحالة الحالية
            </span>

            <Badge variant={appearance.variant}>
              {appearance.label}
            </Badge>
          </div>
        </div>

        {actionOptions.length > 0 ? (
          <SelectField
            label="الإجراء"
            name="action"
            options={actionOptions}
            value={action}
            emptyLabel="اختر الإجراء"
            required
            disabled={isSubmitting}
            onChange={(event) => {
              const value = event.target.value;

              if (
                value === "" ||
                value === "pause" ||
                value === "resume" ||
                value === "cancel"
              ) {
                setAction(value);
                setError("");
              }
            }}
          />
        ) : (
          <p className="text-body text-muted">
            هذا الاشتراك ملغي.
          </p>
        )}

        {action === "cancel" && (
          <p className="rounded-control bg-warning-bg px-4 py-3 text-body text-warning-foreground">
            عند التأكيد سيتم إلغاء الاشتراك.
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
            disabled={isSubmitting}
            onClick={handleClose}
          >
            إغلاق
          </Button>

          {actionOptions.length > 0 && (
            <Button
              type="submit"
              disabled={!action || isSubmitting}
            >
              {isSubmitting
                ? "جارٍ التنفيذ…"
                : "تأكيد الإجراء"}
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}
