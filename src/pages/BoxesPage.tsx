import { useState } from "react";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Eye, Pencil, Plus } from "lucide-react";

import { ApiQueryFeedback } from "../components/ui/ApiQueryFeedback";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { ConfirmActionDialog } from "../components/ui/ConfirmActionDialog";
import { DataTable } from "../components/ui/DataTable";
import type { DataTableColumn } from "../components/ui/DataTable";
import { Modal } from "../components/ui/Modal";
import { PageHeader } from "../components/ui/PageHeader";
import { Pagination } from "../components/ui/Pagination";
import { SearchInput } from "../components/ui/SearchInput";
import { SelectField } from "../components/ui/SelectField";

import { authStorage } from "../features/auth/utils/AuthStorage";
import { BoxDetailsDialog } from "../features/boxes/components/BoxDetailsDialog";
import { CreateBoxDialog } from "../features/boxes/components/CreateDetailDialog";
import { UpdateBoxDialog } from "../features/boxes/components/UpdateBoxDialog";
import { boxStatusOptions, canEditBoxItems, getBoxStatusAppearance } from "../features/boxes/data/BoxStatusData";
import { boxApi, boxesKey, boxShippingActions } from "../features/boxes/services/BoxApi";
import type { BoxShippingAction } from "../features/boxes/services/BoxApi";
import type { BoxPreview, CreateBoxRequest } from "../features/boxes/types/BoxesReview";
import { clothingApi, clothingKey } from "../features/clothing/services/ClothingApi";
import { subscriptionApi, subscriptionsKey } from "../features/subscription/services/SubscriptionApi";
import { apiErrorMessage } from "../shared/api/apiData";

const PAGE_SIZE = 4;

type Selection = { id: number; mode: "detail" | "edit" };

export function BoxesPage() {
  const queryClient = useQueryClient();
  const list = useQuery({ queryKey: boxesKey, queryFn: boxApi.list });
  const clothes = useQuery({ queryKey: clothingKey, queryFn: clothingApi.list });
  const subscriptions = useQuery({ queryKey: subscriptionsKey, queryFn: subscriptionApi.list });
  const [selection, setSelection] = useState<Selection | null>(null);
  const [shippingAction, setShippingAction] = useState<BoxShippingAction | null>(null);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const delivery = useMutation({
    mutationFn: async ({ id, status }: Pick<BoxPreview, "id" | "status">) => {
      const needsShipping = canEditBoxItems(status);
      if (needsShipping) await boxApi.shippingAction(id, "ship");

      try {
        await boxApi.shippingAction(id, "confirm-receipt");
      } catch (error) {
        if (!needsShipping) throw error;
        const reason = apiErrorMessage(error, "السيرفر ما أكّد التوصيل.");
        throw new Error(`تم شحن البوكس، وتعذّر تأكيد توصيله. ${reason}`, { cause: error });
      }
    },
    onMutate: () => { setMessage(""); },
    onSuccess: (_result, { id }) => {
      setMessage(`تم تأكيد توصيل البوكس رقم ${id}.`);
    },
    onSettled: refreshBoxes,
  });
  const id = selection?.id;
  const detail = useQuery({
    queryKey: [...boxesKey, id],
    queryFn: id === undefined ? skipToken : ({ signal }) => boxApi.detail(id, signal),
  });
  const box = detail.data;
  const shipping = useQuery({
    queryKey: [...boxesKey, id, "shipping"],
    queryFn: id === undefined || selection?.mode !== "detail"
      ? skipToken
      : ({ signal }) => boxApi.shipping(id, signal),
    retry: false,
  });

  const boxes = list.data ?? [];
  const inventory = clothes.data ?? [];
  const activeSubscriptions = (subscriptions.data ?? []).filter((item) => item.status === "ACTIVE");
  const subscriptionOptions = activeSubscriptions.map((item) => ({
    value: String(item.id),
    label: `#${item.id} · ${item.child.name} · ${item.plan.name} · حتى ${item.plan.itemsCount} قطع`,
    maxItems: item.plan.itemsCount,
  }));
  const available = inventory.filter((item) => item.status === "AVAILABLE");
  const currentItems = (box?.boxItems ?? []).map(({ clothingItemId, clothingItem }) => {
    const inventoryItem = inventory.find((item) => item.id === clothingItemId);
    return {
      id: clothingItemId,
      name: clothingItem?.name ?? inventoryItem?.name ?? `#${clothingItemId}`,
      size: inventoryItem?.size,
    };
  });
  const itemOptions = [...new Map([...available, ...currentItems].map((item) => [item.id, item])).values()];
  const maxItems = subscriptions.data?.find((item) => item.id === box?.subscriptionId)?.plan.itemsCount;
  const shippingOptions = box ? boxShippingActions(box.status, authStorage.getUser()?.role) : [];

  const term = search.trim();
  const matching = boxes.filter((item) =>
    (String(item.id).includes(term) || String(item.subscriptionId).includes(term)) &&
    (!status || item.status === status),
  );
  const totalPages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const statusOptions = [...new Set(boxes.map((item) => item.status))]
    .map((value) => ({ value, label: getBoxStatusAppearance(value).label }));

  async function refreshBoxes() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: boxesKey }),
      queryClient.invalidateQueries({ queryKey: clothingKey }),
    ]);
  }

  async function create(data: CreateBoxRequest) {
    const selected = activeSubscriptions.find((item) => item.id === data.subscriptionId);
    if (!selected || data.clothingItemIds.length > selected.plan.itemsCount) {
      throw new Error("اختر اشتراكاً نشطاً وعدد قطع مناسب للباقة.");
    }
    if (!data.clothingItemIds.every((id) => available.some((item) => item.id === id))) {
      throw new Error("اختر القطع من قائمة الملابس المتاحة.");
    }
    await boxApi.create(data);
    setSearch("");
    setStatus("");
    setPage(1);
    setMessage("تمت إضافة البوكس.");
    await refreshBoxes();
  }

  const columns: DataTableColumn<BoxPreview>[] = [
    { id: "id", header: "رقم البوكس", cell: (item) => <bdi>#{item.id}</bdi> },
    { id: "subscriptionId", header: "رقم الاشتراك", cell: (item) => <bdi>#{item.subscriptionId}</bdi> },
    { id: "items", header: "عدد القطع", cell: (item) => item.boxItems?.length ?? "—" },
    { id: "status", header: "الحالة", cell: (item) => {
      const appearance = getBoxStatusAppearance(item.status);
      return <Badge variant={appearance.variant}>{appearance.label}</Badge>;
    } },
    { id: "actions", header: "الإجراءات", cell: (item) => (
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" aria-label={`عرض البوكس ${item.id}`}
          onClick={() => setSelection({ id: item.id, mode: "detail" })}>
          <Eye size={18} aria-hidden="true" />
        </Button>
        {canEditBoxItems(item.status) &&
          <Button variant="ghost" size="sm" aria-label={`تعديل قطع البوكس ${item.id}`}
            onClick={() => setSelection({ id: item.id, mode: "edit" })}>
            <Pencil size={18} aria-hidden="true" />
          </Button>}
        {(item.status === "SHIPPED" || canEditBoxItems(item.status)) && (
          <Button variant="secondary" size="sm" className="whitespace-nowrap"
            aria-label={`تم توصيل البوكس ${item.id}`}
            disabled={delivery.isPending}
            onClick={() => { if (!delivery.isPending) delivery.mutate({ id: item.id, status: item.status }); }}>
            <Check size={16} aria-hidden="true" />
            {delivery.isPending && delivery.variables.id === item.id ? "جارٍ التأكيد…" : "تم توصيل"}
          </Button>
        )}
      </div>
    ) },
  ];

  return (
    <section dir="rtl" className="space-y-6">
      <PageHeader title="البوكسات" actions={
        <Button onClick={() => { setMessage(""); setCreating(true); }}>
          <Plus size={18} aria-hidden="true" />إضافة بوكس
        </Button>
      } />
      {message && <p role="status" className="rounded-control bg-success-bg p-3 text-success-foreground">{message}</p>}
      {delivery.isError && (
        <p role="alert" className="rounded-control bg-error-bg p-3 text-error-foreground">
          {apiErrorMessage(delivery.error, "تعذّر تأكيد توصيل البوكس.")}
        </p>
      )}
      <Card className="grid items-end gap-4 p-5 sm:grid-cols-2">
        <SearchInput label="البحث في البوكسات" placeholder="ابحث برقم البوكس أو الاشتراك" value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
        <SelectField label="الحالة" options={statusOptions.length ? statusOptions : boxStatusOptions}
          emptyLabel="الكل" value={status}
          onChange={(event) => { setStatus(event.target.value); setPage(1); }} />
      </Card>
      <Card className="p-4">
        {list.isPending || list.isLoadingError ? (
          <ApiQueryFeedback pending={list.isPending} failed={list.isLoadingError} onRetry={() => list.refetch()} />
        ) : (
          <>
            <DataTable caption="قائمة البوكسات" columns={columns} getRowId={(item) => item.id}
              data={matching.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)}
              emptyMessage="لا توجد بوكسات تطابق البحث." />
            <div className="flex justify-center py-4">
              <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
            </div>
          </>
        )}
      </Card>
      {creating && (clothes.isPending || subscriptions.isPending || clothes.isLoadingError || subscriptions.isLoadingError ? (
        <Modal title="إضافة بوكس" onClose={() => setCreating(false)}>
          <ApiQueryFeedback pending={clothes.isPending || subscriptions.isPending}
            failed={clothes.isLoadingError || subscriptions.isLoadingError}
            onRetry={() => { void clothes.refetch(); void subscriptions.refetch(); }} />
        </Modal>
      ) : (
        <CreateBoxDialog subscriptionOptions={subscriptionOptions} clothingItems={available}
          onCreate={create} onClose={() => setCreating(false)} />
      ))}
      {selection && !box && (
        <Modal title="تفاصيل البوكس" onClose={() => setSelection(null)}>
          <ApiQueryFeedback pending={detail.isPending} failed={detail.isError} onRetry={() => detail.refetch()} />
        </Modal>
      )}
      {box && selection?.mode === "edit" && (clothes.isPending || subscriptions.isPending || clothes.isLoadingError || subscriptions.isLoadingError ? (
        <Modal title="تعديل محتويات البوكس" onClose={() => setSelection(null)}>
          <ApiQueryFeedback pending={clothes.isPending || subscriptions.isPending}
            failed={clothes.isLoadingError || subscriptions.isLoadingError}
            onRetry={() => { void clothes.refetch(); void subscriptions.refetch(); }} />
        </Modal>
      ) : (
        <UpdateBoxDialog key={box.id} box={box} clothingItems={itemOptions} maxItems={maxItems}
          onUpdate={async (id, values) => {
            await boxApi.updateItems(id, values);
            setMessage("تم تعديل محتويات البوكس.");
            await refreshBoxes();
          }}
          onClose={() => setSelection(null)} />
      ))}
      {box && selection?.mode === "detail" && !shippingAction && (
        <BoxDetailsDialog box={box} clothingItems={itemOptions} onClose={() => setSelection(null)}>
          {shipping.data?.status && <p className="text-muted">حالة الشحن: {shipping.data.status}</p>}
          {shippingOptions.length > 0 && <div className="flex flex-wrap gap-2">
            {shippingOptions.map((action) => (
              <Button key={action.key} variant="secondary" onClick={() => setShippingAction(action)}>
                {action.label}
              </Button>
            ))}
          </div>}
        </BoxDetailsDialog>
      )}
      {box && shippingAction && (
        <ConfirmActionDialog title={shippingAction.label} actionLabel={shippingAction.label}
          description={`هل تريد تنفيذ هذا الإجراء للبوكس رقم ${box.id}؟`} variant="primary"
          onConfirm={async () => {
            await boxApi.shippingAction(box.id, shippingAction.key);
            setMessage("تم تنفيذ الإجراء.");
            await refreshBoxes();
          }}
          onClose={() => setShippingAction(null)} />
      )}
    </section>
  );
}
