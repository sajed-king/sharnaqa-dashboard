import { Package, Shirt } from "lucide-react";

import { Badge } from "../../../components/ui/Badge";
import { Card } from "../../../components/ui/Card";

import type { Plan } from "../types/Plan";

type PlanCardProps = {
  plan: Plan;
};

const priceFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function PlanCard({ plan }: PlanCardProps) {
  const formattedPrice = priceFormatter.format(
    Number(plan.monthlyPrice),
  );

  return (
    <Card className="flex h-full flex-col p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-control bg-info-bg text-info-foreground">
          <Package
            aria-hidden="true"
            size={25}
            strokeWidth={1.6}
          />
        </span>

        <Badge
  variant={plan.isActive ? "success" : "neutral"}
>
  {plan.isActive ? "باقة نشطة" : "باقة غير نشطة"}
</Badge>

      </div>

      <h2 className="text-xl font-semibold text-heading">
        {plan.name}
      </h2>

      <div className="my-7">
        <p className="mb-2 text-body text-muted">
          السعر الشهري
        </p>

        <div className="flex flex-wrap items-baseline gap-2">
          <bdi
            dir="ltr"
            className="text-4xl font-bold text-primary"
          >
            {formattedPrice}
          </bdi>

          <span className="text-body text-muted">
            شهرياً
          </span>
        </div>
      </div>

      <div className="mt-auto flex items-center gap-3 border-t border-outline pt-5">
        <Shirt
          aria-hidden="true"
          size={22}
          strokeWidth={1.6}
          className="shrink-0 text-primary"
        />

        <p className="text-body text-muted">
          عدد القطع:
          {" "}
          <span className="font-semibold text-heading">
            {plan.itemsCount}
          </span>
        </p>
      </div>
    </Card>
  );
}