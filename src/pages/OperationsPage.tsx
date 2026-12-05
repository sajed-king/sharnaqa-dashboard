import { useState } from "react";
import type { FormEvent } from "react";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Link } from "react-router";

import { ApiQueryFeedback } from "../components/ui/ApiQueryFeedback";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { ConfirmActionDialog } from "../components/ui/ConfirmActionDialog";
import { DataTable } from "../components/ui/DataTable";
import { Modal } from "../components/ui/Modal";
import { PageHeader } from "../components/ui/PageHeader";
import { SelectField } from "../components/ui/SelectField";
import { TextField } from "../components/ui/TextField";
import { authStorage } from "../features/auth/utils/AuthStorage";
import { canEditBoxItems, getBoxStatusAppearance } from "../features/boxes/data/BoxStatusData";
import { boxApi, boxesKey } from "../features/boxes/services/BoxApi";
import { clothingApi, clothingKey } from "../features/clothing/services/ClothingApi";
import { operationsApi, operationsKey } from "../features/operations/OperationsApi";
import type { CleaningStatus, OperationKind, OperationRecord } from "../features/operations/OperationsApi";
import { rentalApi, rentalsKey } from "../features/rentals/services/RentalApi";
import { subscriptionApi, subscriptionsKey } from "../features/subscription/services/SubscriptionApi";
import { apiErrorMessage } from "../shared/api/apiData";

const labels: Record<OperationKind, string> = {
  exchanges: "تبديل البوكسات",
  "cleaning-record": "سجلات التنظيف",
  "trade-in": "استبدال الملابس",
};

const createLabels: Record<OperationKind, string> = {
  exchanges: "طلب تبديل بوكس",
  "cleaning-record": "إضافة سجل تنظيف",
  "trade-in": "إضافة سجل استبدال ملابس",
};

const cleaningStatusOptions = [
  { value: "IN_PROGRESS", label: "قيد التنفيذ" },
  { value: "COMPLETED", label: "مكتمل" },
  { value: "FAILED", label: "فشل" },
] as const satisfies readonly { value: CleaningStatus; label: string }[];

const manualUser = "manual";

export function OperationsPage() {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<OperationKind>("cleaning-record");
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const [removing, setRemoving] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [exchangeSubscription, setExchangeSubscription] = useState("");
  const [tradeInUser, setTradeInUser] = useState("");
  const list = useQuery({
    queryKey: [...operationsKey, kind],
    queryFn: ({ signal }) => operationsApi.list(kind, signal),
  });
  const detail = useQuery({
    queryKey: [...operationsKey, kind, viewing],
    queryFn: viewing === null ? skipToken : ({ signal }) => operationsApi.detail(kind, viewing, signal),
  });
  const replacementId = kind === "exchanges" && viewing !== null ? detail.data?.newBoxId : undefined;
  const replacement = useQuery({
    queryKey: [...boxesKey, replacementId],
    queryFn: replacementId == null ? skipToken : ({ signal }) => boxApi.detail(replacementId, signal),
  });
  const replacementStatus = replacement.data && getBoxStatusAppearance(replacement.data.status);
  const clothing = useQuery({
    queryKey: clothingKey,
    queryFn: clothingApi.list,
    enabled: creating && kind === "cleaning-record",
    staleTime: 0,
  });
  const exchangeOpen = creating && kind === "exchanges";
  const subscriptions = useQuery({
    queryKey: subscriptionsKey,
    queryFn: subscriptionApi.list,
    enabled: exchangeOpen,
  });
  const boxes = useQuery({
    queryKey: boxesKey,
    queryFn: boxApi.list,
    enabled: exchangeOpen,
  });
  const rentals = useQuery({
    queryKey: [...rentalsKey, false, ""],
    queryFn: ({ signal }) => rentalApi.list(false, signal),
    enabled: creating && kind === "trade-in",
  });
  const exchangeLoading = subscriptions.isPending || boxes.isPending;
  const exchangeFailed = subscriptions.isError || boxes.isError;
  const boxSubscriptionIds = new Set(boxes.data?.map((box) => box.subscriptionId));
  const exchangeSubscriptions = subscriptions.data?.filter((item) => boxSubscriptionIds.has(item.id)) ?? [];
  const selectedSubscription = exchangeSubscriptions.find((item) => String(item.id) === exchangeSubscription);
  const exchangeBoxes = boxes.data?.filter((box) => box.subscriptionId === selectedSubscription?.id) ?? [];
  const hasExchangeBox = exchangeBoxes.some((box) => !canEditBoxItems(box.status));
  const hasPreparingBox = exchangeBoxes.some((box) => canEditBoxItems(box.status));
  const tradeInRecords = kind === "trade-in" ? list.data ?? [] : [];
  const currentUser = authStorage.getUser();
  const knownUserIds = new Set<number>();
  for (const operation of [...tradeInRecords, ...(rentals.data ?? [])]) {
    if (operation.userId && Number.isSafeInteger(operation.userId) && operation.userId > 0) {
      knownUserIds.add(operation.userId);
    }
  }
  if (currentUser) knownUserIds.add(currentUser.id);
  const tradeInStatuses = [...new Set(["PENDING", ...tradeInRecords.flatMap((item) => item.status ? [item.status] : [])])];
  const clothingItems = clothing.data ?? [];
  const loadingClothing = clothing.isPending || clothing.isFetching;
  const canChooseClothing = !loadingClothing && !clothing.isError && clothingItems.length > 0;
  const record = detail.data;
  const removeLabel = kind === "exchanges" ? "إلغاء الطلب" : "حذف السجل";
  const close = () => { if (!pending) setCreating(false); };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const text = (key: string) => String(fields.get(key) ?? "").trim();
    setPending(true);
    setError("");
    try {
      switch (kind) {
        case "exchanges": {
          const box = exchangeBoxes.find((item) => String(item.id) === text("oldBoxId"));
          const reason = text("reason");
          if (exchangeLoading || exchangeFailed || !selectedSubscription || !box) {
            setError("اختر الاشتراك والبوكس التابع له.");
            return;
          }
          if (canEditBoxItems(box.status)) {
            setError("البوكس قيد التجهيز. عدّل محتوياته من صفحة البوكسات.");
            return;
          }
          if (!reason || reason.length > 500) {
            setError("أدخل سبب التبديل ضمن 500 حرف.");
            return;
          }
          await operationsApi.create(kind, {
            subscriptionId: selectedSubscription.id, oldBoxId: box.id, reason,
          });
          break;
        }
        case "cleaning-record": {
          const itemId = text("clothingItemId");
          const selectedItem = clothingItems.find((item) => String(item.id) === itemId);
          if (!canChooseClothing || !selectedItem) {
            setError("اختر قطعة من قائمة الملابس.");
            return;
          }
          const status = cleaningStatusOptions.find((option) => option.value === text("status"))?.value;
          if (!status) {
            setError("اختر حالة التنظيف.");
            return;
          }
          await operationsApi.create(kind, {
            clothingItemId: selectedItem.id, method: text("method"),
            cleanedAt: new Date(text("cleanedAt")).toISOString(), status,
          });
          break;
        }
        case "trade-in": {
          const userId = Number(tradeInUser === manualUser ? text("manualUserId") : tradeInUser);
          const description = text("description");
          const credit = text("creditValue");
          const creditValue = Number(credit);
          const status = text("status");
          if (!Number.isSafeInteger(userId) || userId < 1 ||
              (tradeInUser !== manualUser && !knownUserIds.has(userId))) {
            setError("اختر مستخدماً من القائمة أو أدخل رقم مستخدم صحيحاً.");
            return;
          }
          if (!description || !credit || !Number.isFinite(creditValue) || creditValue < 0 || !tradeInStatuses.includes(status)) {
            setError("أدخل الوصف وقيمة الرصيد واختر الحالة.");
            return;
          }
          await operationsApi.create(kind, { userId, description, creditValue, status });
          break;
        }
      }
      await queryClient.invalidateQueries({ queryKey: [...operationsKey, kind] });
      setCreating(false);
    } catch (error) {
      setError(apiErrorMessage(error, "تعذّر حفظ السجل."));
    } finally {
      setPending(false);
    }
  }

  return (
    <section dir="rtl" className="space-y-6">
      <PageHeader title="العمليات" actions={
        <Button onClick={() => {
          setError("");
          setExchangeSubscription("");
          setTradeInUser("");
          setCreating(true);
        }}>
          <Plus size={18} aria-hidden="true" />
          {createLabels[kind]}
        </Button>
      } />
      <Card className="space-y-4 p-5">
        <div className="max-w-sm">
          <SelectField label="القسم" value={kind}
            options={Object.entries(labels).map(([value, label]) => ({ value, label }))}
            onChange={(event) => {
              const value = event.target.value;
              if (value === "exchanges" || value === "cleaning-record" || value === "trade-in") setKind(value);
            }} />
        </div>
        {list.isPending || list.isLoadingError ? (
          <ApiQueryFeedback pending={list.isPending} failed={list.isLoadingError} onRetry={() => list.refetch()} />
        ) : (
          <DataTable<OperationRecord> caption={labels[kind]} data={list.data ?? []}
            getRowId={(item) => item.id} emptyMessage="لا توجد سجلات لعرضها."
            columns={[
              { id: "id", header: "الرقم", cell: (item) => item.id },
              { id: "summary", header: "البيان", cell: (item) => item.reason ?? item.method ?? item.description ?? "—" },
              { id: "status", header: "الحالة", cell: (item) => item.status ?? "—" },
              { id: "actions", header: "الإجراءات", cell: (item) => (
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setViewing(item.id)}>عرض</Button>
                  {(kind !== "exchanges" || item.status === "PENDING") &&
                    <Button variant="danger" size="sm" onClick={() => setRemoving(item.id)}>{removeLabel}</Button>}
                </div>
              ) },
            ]} />
        )}
      </Card>
      {creating && (
        <Modal title={createLabels[kind]} onClose={close}>
          <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
            <fieldset disabled={pending} className="space-y-4">
              {kind === "exchanges" && <>
                <SelectField label="الاشتراك" name="subscriptionId" emptyLabel="اختر اشتراكاً"
                  value={exchangeSubscription} required
                  disabled={exchangeLoading || exchangeFailed || exchangeSubscriptions.length === 0}
                  options={exchangeSubscriptions.map((item) => ({
                    value: String(item.id), label: `${item.child.name} · #${item.id}`,
                  }))}
                  onChange={(event) => { setExchangeSubscription(event.target.value); setError(""); }} />
                <SelectField key={exchangeSubscription} label="البوكس الحالي" name="oldBoxId" emptyLabel="اختر بوكساً"
                  disabled={!selectedSubscription || exchangeLoading || exchangeFailed} required
                  options={exchangeBoxes.map((box) => ({
                    value: String(box.id), label: `#${box.id} · ${getBoxStatusAppearance(box.status).label}`,
                    disabled: canEditBoxItems(box.status),
                  }))}
                  onChange={() => setError("")} />
                {hasPreparingBox && (
                  <p className="text-sm text-muted">
                    البوكس قيد التجهيز بتقدر تعدّل محتوياته من{" "}
                    <Link to="/boxes" className="font-semibold text-primary underline">صفحة البوكسات</Link>.
                  </p>
                )}
                {(exchangeLoading || exchangeFailed) ? (
                  <ApiQueryFeedback pending={exchangeLoading} failed={exchangeFailed}
                    onRetry={() => { void subscriptions.refetch(); void boxes.refetch(); }} />
                ) : exchangeSubscriptions.length === 0 && (
                  <p role="status" className="text-muted">ما في اشتراكات مرتبطة ببوكسات للاختيار.</p>
                )}
                <TextField label="سبب التبديل" name="reason" maxLength={500} required />
              </>}
              {kind === "cleaning-record" && <>
                <SelectField label="قطعة الملابس" name="clothingItemId" required disabled={!canChooseClothing}
                  emptyLabel="اختر قطعة"
                  options={clothingItems.map((item) => ({
                    value: String(item.id),
                    label: `${item.name} · ${item.size} · #${item.id}`,
                  }))} />
                {(loadingClothing || clothing.isError) ? (
                  <ApiQueryFeedback pending={loadingClothing} failed={clothing.isError}
                    onRetry={() => clothing.refetch()} />
                ) : clothingItems.length === 0 && (
                  <p role="status" className="text-muted">ما في قطع ملابس متاحة للاختيار.</p>
                )}
                <TextField label="طريقة التنظيف" name="method" required />
                <TextField label="وقت التنظيف" name="cleanedAt" type="datetime-local" required />
                <SelectField label="الحالة" name="status" options={cleaningStatusOptions}
                  emptyLabel="اختر حالة التنظيف" defaultValue="COMPLETED" required />
              </>}
              {kind === "trade-in" && <>
                <SelectField label="المستخدم" name="userId" value={tradeInUser} emptyLabel="اختر مستخدماً"
                  required onChange={(event) => { setTradeInUser(event.target.value); setError(""); }}
                  options={[
                    ...[...knownUserIds].sort((a, b) => a - b).map((id) => ({
                      value: String(id), label: id === currentUser?.id
                        ? `${currentUser.name} · الحساب الحالي · #${id}`
                        : `مستخدم #${id}`,
                    })),
                    { value: manualUser, label: "إدخال رقم مستخدم آخر" },
                  ]} />
                {tradeInUser === manualUser &&
                  <TextField label="رقم المستخدم" name="manualUserId" type="number" min="1" step="1" required />}
                <TextField label="الوصف" name="description" required />
                <TextField label="قيمة الرصيد" name="creditValue" type="number" min="0" step="0.01" required />
                <SelectField label="الحالة" name="status" defaultValue="PENDING" required
                  emptyLabel="اختر الحالة" options={tradeInStatuses.map((value) => ({
                    value, label: value === "PENDING" ? "قيد الانتظار" : value,
                  }))} />
              </>}
            </fieldset>
            {error && <p role="alert" className="text-error-foreground">{error}</p>}
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={close} disabled={pending}>إلغاء</Button>
              <Button type="submit" disabled={pending || (kind === "cleaning-record" && !canChooseClothing) ||
                (kind === "exchanges" && (exchangeLoading || exchangeFailed || !hasExchangeBox))}>
                {pending ? "جارٍ الحفظ…" : "حفظ السجل"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {viewing !== null && (
        <Modal title="تفاصيل السجل" onClose={() => setViewing(null)}>
          {record ? <>
            <dl className="divide-y divide-outline">
              {[
                ["رقم السجل", record.id], ["الحالة", record.status], ["تاريخ الإنشاء", record.createdAt?.slice(0, 10)],
                ["رقم الاشتراك", record.subscriptionId], ["البوكس السابق", record.oldBoxId], ["البوكس الجديد", record.newBoxId],
                ["السبب", record.reason], ["رقم القطعة", record.clothingItemId], ["طريقة التنظيف", record.method],
                ["تاريخ التنظيف", record.cleanedAt?.slice(0, 10)], ["رقم المستخدم", record.userId],
                ["الوصف", record.description], ["قيمة الرصيد", record.creditValue],
              ].filter(([, value]) => value !== undefined && value !== null).map(([label, value]) => (
                <div className="flex justify-between gap-4 py-2" key={label}>
                  <dt className="text-muted">{label}</dt><dd>{value}</dd>
                </div>
              ))}
            </dl>
            {replacementId != null && (
              <div className="mt-4 rounded-control border border-outline p-3">
                {replacementStatus ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium">حالة البوكس البديل</p>
                      <Badge variant={replacementStatus.variant}>{replacementStatus.label}</Badge>
                    </div>
                    {replacement.data?.status === "SHIPPED" && (
                      <p className="text-sm text-muted">بانتظار تأكيد الاستلام من ولي الأمر.</p>
                    )}
                  </div>
                ) : (
                  <ApiQueryFeedback pending={replacement.isPending} failed={replacement.isError}
                    onRetry={() => replacement.refetch()} />
                )}
              </div>
            )}
          </> : <ApiQueryFeedback pending={detail.isPending} failed={detail.isError} onRetry={() => detail.refetch()} />}
        </Modal>
      )}
      {removing !== null && <ConfirmActionDialog title={removeLabel}
        description={`هل تريد تنفيذ هذا الإجراء للسجل رقم ${removing}؟`} actionLabel={removeLabel}
        onConfirm={async () => {
          await operationsApi.remove(kind, removing);
          await queryClient.invalidateQueries({ queryKey: [...operationsKey, kind] });
        }}
        onClose={() => setRemoving(null)} />}
    </section>
  );
}
