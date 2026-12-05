import { Pencil } from "lucide-react";

import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";

import type { Customer } from "../../features/customer/types/customer";

type CustomerDetailsProps = {
  customer: Customer | null;
  onEdit: (customer: Customer) => void;
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Damascus",
});

export function CustomerDetails({
  customer,
  onEdit,
}: CustomerDetailsProps) {
  if (!customer) {
    return (
      <Card className="p-6">
        <p className="text-center text-body text-muted">
          يتعذّر عرض تفاصيل الحساب.
        </p>
      </Card>
    );
  }

  const details = [
    {
      label: "رقم الحساب",
      value: <bdi dir="ltr">{customer.id}</bdi>,
    },
    {
      label: "رقم الهاتف",
      value: <bdi dir="ltr">{customer.phone || "—"}</bdi>,
    },
    {
      label: "البريد الإلكتروني",
      value: (
        <bdi dir="ltr" className="break-all">
          {customer.email}
        </bdi>
      ),
    },
    {
      label: "العنوان",
      value: customer.address || "—",
    },
    {
      label: "الصلاحية",
      value: (
        <Badge variant="info">
          {customer.role === "PARENT"
            ? "زبون"
            : customer.role}
        </Badge>
      ),
    },
    {
      label: "رصيد المحفظة",
      value: (
        <bdi dir="ltr">
          {typeof customer.walletBalance === "number"
            ? customer.walletBalance.toLocaleString("en-US")
            : customer.walletBalance}
        </bdi>
      ),
    },
    {
      label: "تاريخ إنشاء الحساب",
      value: (
        <bdi dir="ltr">
          {dateFormatter.format(
            new Date(customer.createdAt),
          )}
        </bdi>
      ),
    },
    {
      label: "آخر تحديث",
      value: (
        <bdi dir="ltr">
          {dateFormatter.format(
            new Date(customer.updatedAt),
          )}
        </bdi>
      ),
    },
  ];

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="mb-5 text-2xl font-semibold text-heading">
        تفاصيل الحساب
      </h2>

      <div className="rounded-control bg-info-bg/50 px-4 py-4 text-center">
        <h3 className="text-xl font-semibold text-heading">
          {customer.name}
        </h3>
      </div>

      <dl className="mt-3 divide-y divide-outline">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="flex items-start justify-between gap-4 py-4"
          >
            <dt className="shrink-0 text-body text-muted">
              {detail.label}
            </dt>

            <dd className="min-w-0 text-end text-body font-medium text-heading">
              {detail.value}
            </dd>
          </div>
        ))}
      </dl>

      <Button
        className="mt-5 w-full"
        onClick={() => onEdit(customer)}
      >
        <Pencil
          aria-hidden="true"
          size={18}
          strokeWidth={1.8}
        />

        تعديل البيانات
      </Button>
    </Card>
  );
}
