import { useState } from "react";
import type { FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { ApiQueryFeedback } from "../../../components/ui/ApiQueryFeedback";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { SelectField } from "../../../components/ui/SelectField";
import { apiErrorMessage } from "../../../shared/api/apiData";
import { useChildren } from "../../children/hooks/useChildren";
import { subscriptionApi, subscriptionPlansKey } from "../services/SubscriptionApi";
import type { CreateSubscriptionRequest } from "../types/Subscription";

type CreateSubscriptionDialogProps = {
  onCreate: (data: CreateSubscriptionRequest) => Promise<void>;
  onClose: () => void;
};

export function CreateSubscriptionDialog({ onCreate, onClose }: CreateSubscriptionDialogProps) {
  const children = useChildren();
  const planQuery = useQuery({
    queryKey: subscriptionPlansKey,
    queryFn: subscriptionApi.plans,
    refetchOnMount: "always",
  });
  const plans = planQuery.isError ? [] : planQuery.data ?? [];
  const loadingPlans = planQuery.isPending || (planQuery.isFetching && plans.length === 0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const close = () => { if (!pending) onClose(); };
  const childOptions = (children.data ?? []).map((child) => ({ value: String(child.id), label: child.name }));
  const planOptions = plans.map((plan) => ({
    value: String(plan.id),
    label: `${plan.name} — ${plan.monthlyPrice}`,
  }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const childId = Number(fields.get("childId"));
    const planId = Number(fields.get("planId"));
    if (!childOptions.some((option) => Number(option.value) === childId) ||
        !plans.some((plan) => plan.id === planId)) return;

    setPending(true);
    setError("");
    try {
      await onCreate({ childId, planId });
      onClose();
    } catch (error) {
      setError(apiErrorMessage(error, "تعذّر إنشاء الاشتراك."));
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal title="إنشاء اشتراك" onClose={close}>
      <ApiQueryFeedback pending={children.isPending} failed={children.isLoadingError}
        onRetry={() => children.refetch()} />
      {children.isSuccess && childOptions.length === 0 && (
        <p className="mb-4 text-muted">أضف طفلاً إلى الحساب لتتمكن من إنشاء اشتراك.</p>
      )}
      <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
        <fieldset disabled={pending} className="space-y-4">
          <SelectField label="الطفل" name="childId" options={childOptions}
            emptyLabel="اختر الطفل" required />
          <SelectField label="الباقة" name="planId" options={planOptions}
            emptyLabel={loadingPlans ? "جارٍ تحميل الباقات…" : "اختر الباقة"}
            required disabled={loadingPlans || planOptions.length === 0} />
        </fieldset>
        {planQuery.isError && (
          <div className="flex items-center gap-3">
            <p role="alert" className="text-error-foreground">تعذّر تحميل الباقات.</p>
            <Button variant="secondary" size="sm" disabled={planQuery.isFetching || pending}
              onClick={() => planQuery.refetch()}>إعادة المحاولة</Button>
          </div>
        )}
        {!loadingPlans && planQuery.isSuccess && planOptions.length === 0 && (
          <p role="status" className="text-muted">
            ما في باقات نشطة متاحة للاشتراك.{" "}
            <Link className="font-medium text-primary underline" to="/plans">إدارة الباقات</Link>
          </p>
        )}
        {error && <p role="alert" className="text-error-foreground">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close} disabled={pending}>إلغاء</Button>
          <Button type="submit"
            disabled={pending || planQuery.isFetching || childOptions.length === 0 || plans.length === 0}>
            {pending ? "جارٍ الإنشاء…" : "تأكيد الاشتراك"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
