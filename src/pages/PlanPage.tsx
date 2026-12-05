import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiQueryFeedback } from "../components/ui/ApiQueryFeedback";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { ConfirmActionDialog } from "../components/ui/ConfirmActionDialog";
import { PageHeader } from "../components/ui/PageHeader";
import { SearchInput } from "../components/ui/SearchInput";

import { PlanCard } from "../features/plan/components/PlanCard";
import { PlanForm } from "../features/plan/components/PlanForm";
import { planApi, plansKey } from "../features/plan/services/PlanApi";
import type { Plan, PlanFormValues } from "../features/plan/types/Plan";
import {
  subscriptionPlansKey,
  subscriptionsKey,
} from "../features/subscription/services/SubscriptionApi";

export function PlansPage() {
  const queryClient = useQueryClient();
  const plans = useQuery({ queryKey: plansKey, queryFn: planApi.list });
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<Plan | "create" | null>(null);
  const [deleting, setDeleting] = useState<Plan | null>(null);

  const searchTerm = search.trim().toLocaleLowerCase("ar");

  const filteredPlans = (plans.data ?? []).filter((plan) =>
    plan.name.toLocaleLowerCase("ar").includes(searchTerm),
  );

  async function refreshPlans() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: plansKey }),
      queryClient.invalidateQueries({ queryKey: subscriptionPlansKey, refetchType: "all" }),
      queryClient.invalidateQueries({ queryKey: subscriptionsKey }),
    ]);
  }

  async function save(values: PlanFormValues) {
    if (editor === "create") await planApi.create(values);
    else if (editor) await planApi.update(editor.id, values);
    await refreshPlans();
  }

  return (
    <section dir="rtl" className="space-y-6">
      <PageHeader
        title="الباقات"
        description="عرض الباقات النشطة وأسعارها الشهرية وعدد القطع."
        className="[&_h1]:text-4xl sm:[&_h1]:text-5xl"
        actions={<Button onClick={() => setEditor("create")}>إضافة باقة</Button>}
      />

      <Card className="p-5">
        <div className="max-w-md">
          <SearchInput
            label="البحث عن باقة"
            placeholder="ابحث باسم الباقة"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />
        </div>
      </Card>

      {plans.isPending || plans.isLoadingError ? (
        <ApiQueryFeedback pending={plans.isPending} failed={plans.isLoadingError}
          onRetry={() => plans.refetch()} />
      ) : filteredPlans.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredPlans.map((plan) => (
            <div key={plan.id} className="flex flex-col gap-2">
              <PlanCard plan={plan} />
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setEditor(plan)}>
                  تعديل
                </Button>
                <Button size="sm" variant="danger" onClick={() => setDeleting(plan)}>
                  حذف
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card className="px-5 py-12">
          <p className="text-center text-body text-muted">
            {searchTerm
              ? "لا توجد باقات تطابق البحث."
              : "لا توجد باقات نشطة حالياً."}
          </p>
        </Card>
      )}
      {editor && <PlanForm plan={editor === "create" ? undefined : editor}
        onSave={save} onClose={() => setEditor(null)} />}
      {deleting && <ConfirmActionDialog
        title="حذف الباقة"
        description={`هل تريد حذف باقة «${deleting.name}» من الكتالوج؟`}
        actionLabel="حذف الباقة"
        onConfirm={async () => { await planApi.remove(deleting.id); await refreshPlans(); }}
        onClose={() => setDeleting(null)}
      />}
    </section>
  );
}
