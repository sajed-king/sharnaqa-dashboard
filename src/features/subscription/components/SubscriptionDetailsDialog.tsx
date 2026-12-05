import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";

import { getSubscriptionStatusAppearance } from "../data/data";

import type { SubscriptionDetails } from "../types/Subscription";

type SubscriptionDetailsDialogProps = {
  subscription: SubscriptionDetails;
  onClose: () => void;
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Damascus",
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

export function SubscriptionDetailsDialog({
  subscription,
  onClose,
}: SubscriptionDetailsDialogProps) {
  const appearance = getSubscriptionStatusAppearance(subscription.status);

  const details = [
    {
      label: "رقم الاشتراك",
      value: <bdi dir="ltr">{subscription.id}</bdi>,
    },
    {
      label: "اسم الطفل",
      value: subscription.child.name,
    },
    {
      label: "تاريخ ميلاد الطفل",
      value: (
        <bdi dir="ltr">
          {formatDate(subscription.child.birthDate)}
        </bdi>
      ),
    },
    {
      label: "طول الطفل",
      value: `${subscription.child.height} سم`,
    },
    {
      label: "الباقة",
      value: subscription.plan.name,
    },
    {
      label: "السعر الشهري",
      value: Number(subscription.plan.monthlyPrice).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    },
    {
      label: "عدد القطع",
      value: subscription.plan.itemsCount,
    },
    {
      label: "تاريخ البداية",
      value: (
        <bdi dir="ltr">
          {formatDate(subscription.startDate)}
        </bdi>
      ),
    },
    {
      label: "تاريخ النهاية",
      value: (
        <bdi dir="ltr">
          {formatDate(subscription.endDate)}
        </bdi>
      ),
    },
    {
      label: "تاريخ إنشاء الاشتراك",
      value: (
        <bdi dir="ltr">
          {formatDate(subscription.createdAt)}
        </bdi>
      ),
    },
  ];

  return (
    <Modal title="تفاصيل الاشتراك" onClose={onClose}>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4 rounded-control bg-surface-hover px-4 py-3">
          <span className="text-body text-muted">
            الحالة الحالية
          </span>

          <Badge variant={appearance.variant}>
            {appearance.label}
          </Badge>
        </div>

        <dl className="divide-y divide-outline">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="flex justify-between gap-5 py-3"
            >
              <dt className="shrink-0 text-body text-muted">
                {detail.label}
              </dt>

              <dd className="text-end text-body font-medium text-heading">
                {detail.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex justify-end border-t border-outline pt-5">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
          >
            إغلاق
          </Button>
        </div>
      </div>
    </Modal>
  );
}
