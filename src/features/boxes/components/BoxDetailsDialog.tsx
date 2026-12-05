import type { ReactNode } from "react";

import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";

import { getBoxStatusAppearance } from "../data/BoxStatusData";

import type {
  BoxPreview,
  BoxClothingChoice,
} from "../types/BoxesReview";

type BoxDetailsDialogProps = {
  box: BoxPreview;
  clothingItems: readonly BoxClothingChoice[];
  onClose: () => void;
  children?: ReactNode;
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Damascus",
});

export function BoxDetailsDialog({
  box,
  clothingItems,
  onClose,
  children,
}: BoxDetailsDialogProps) {
  const appearance = getBoxStatusAppearance(box.status);

  const details = [
    {
      label: "رقم البوكس",
      value: <bdi dir="ltr">#{box.id}</bdi>,
    },
    {
      label: "رقم الاشتراك",
      value: (
        <bdi dir="ltr">
          #{box.subscriptionId}
        </bdi>
      ),
    },
    {
      label: "الحالة",
      value: (
        <Badge variant={appearance.variant}>
          {appearance.label}
        </Badge>
      ),
    },
    {
      label: "عدد القطع",
      value: box.boxItems.length,
    },
    {
      label: "تاريخ الإنشاء",
      value: (
        <bdi dir="ltr">
          {dateFormatter.format(new Date(box.createdAt))}
        </bdi>
      ),
    },
    {
      label: "آخر تحديث",
      value: (
        <bdi dir="ltr">
          {dateFormatter.format(new Date(box.updatedAt))}
        </bdi>
      ),
    },
  ];

  return (
    <Modal
      title="تفاصيل البوكس"
      onClose={onClose}
    >
      <div className="space-y-6">
        <dl className="divide-y divide-outline">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="flex items-center justify-between gap-4 py-3"
            >
              <dt className="text-body text-muted">
                {detail.label}
              </dt>

              <dd className="text-end text-body font-medium text-heading">
                {detail.value}
              </dd>
            </div>
          ))}
        </dl>

        <div>
          <h3 className="mb-3 text-section-title text-heading">
            محتويات البوكس
          </h3>

          {box.boxItems.length > 0 ? (
            <ul className="divide-y divide-outline rounded-control border border-outline px-4">
              {box.boxItems.map((boxItem) => {
                const clothingItem = clothingItems.find(
                  (item) =>
                    item.id === boxItem.clothingItemId,
                );

                return (
                  <li
                    key={boxItem.id}
                    className="flex items-center justify-between gap-4 py-3 text-body"
                  >
                    <span className="text-heading">
                      {boxItem.clothingItem?.name ?? clothingItem?.name ?? "قطعة ملابس"}
                    </span>

                    <bdi dir="ltr" className="text-muted">
                      #{boxItem.clothingItemId}
                    </bdi>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-body text-muted">
              لا توجد قطع داخل البوكس.
            </p>
          )}
        </div>

        {children}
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
