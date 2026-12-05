import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiQueryFeedback } from "../components/ui/ApiQueryFeedback";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { ConfirmActionDialog } from "../components/ui/ConfirmActionDialog";
import { DataTable } from "../components/ui/DataTable";
import type { DataTableColumn } from "../components/ui/DataTable";
import { PageHeader } from "../components/ui/PageHeader";
import { Pagination } from "../components/ui/Pagination";
import { SelectField } from "../components/ui/SelectField";
import { clothingKey } from "../features/clothing/services/ClothingApi";
import { rentalApi, rentalsKey } from "../features/rentals/services/RentalApi";
import type { Rental, RentalAction } from "../features/rentals/services/RentalApi";

const PAGE_SIZE = 10;
const actionLabels: Record<RentalAction, string> = {
  activate: "تفعيل الإيجار",
  return: "تأكيد الإرجاع",
  cancel: "إلغاء الإيجار",
};
const statusLabels: Record<string, string> = {
  PENDING: "بانتظار التفعيل",
  ACTIVE: "نشط",
  OVERDUE: "متأخر",
  CANCELLED: "ملغي",
  RETURNED: "تم الإرجاع",
};
const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }));

export function RentalsPage() {
  const queryClient = useQueryClient();
  const [mine, setMine] = useState(false);
  const [status, setStatus] = useState("");
  const list = useQuery({
    queryKey: [...rentalsKey, mine, status],
    queryFn: ({ signal }) => rentalApi.list(mine, signal, status || undefined),
  });
  const [page, setPage] = useState(1);
  const [action, setAction] = useState<{ id: number; name: RentalAction } | null>(null);
  const items = list.data ?? [];
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  async function refreshRentals() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: rentalsKey }),
      queryClient.invalidateQueries({ queryKey: clothingKey }),
    ]);
  }

  const columns: DataTableColumn<Rental>[] = [
    { id: "id", header: "رقم الإيجار", cell: (item) => <bdi>#{item.id}</bdi> },
    { id: "clothingItem", header: "القطعة", cell: (item) => item.clothingItem?.name ?? item.clothingItemId ?? "—" },
    { id: "startDate", header: "البداية", cell: (item) => <bdi>{item.startDate?.slice(0, 10) ?? "—"}</bdi> },
    { id: "endDate", header: "النهاية", cell: (item) => <bdi>{item.endDate?.slice(0, 10) ?? "—"}</bdi> },
    { id: "status", header: "الحالة", cell: (item) => (
      <Badge variant={item.status === "ACTIVE" ? "success" : "neutral"}>
        {statusLabels[item.status] ?? item.status}
      </Badge>
    ) },
    { id: "actions", header: "الإجراءات", cell: (item) => {
      const name = mine
        ? (item.status === "PENDING" ? "cancel" : null)
        : (item.status === "PENDING" ? "activate" : item.status === "ACTIVE" ? "return" : null);
      return name ? (
        <Button variant="secondary" size="sm" onClick={() => setAction({ id: item.id, name })}>
          {actionLabels[name]}
        </Button>
      ) : "—";
    } },
  ];

  return (
    <section dir="rtl" className="space-y-6">
      <PageHeader title="الإيجارات" />
      <Card className="space-y-4 p-5">
        <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
          <SelectField label="الإيجارات" value={mine ? "mine" : "all"}
            options={[{ value: "all", label: "كل الإيجارات" }, { value: "mine", label: "إيجارات حسابي" }]}
            onChange={(event) => { setMine(event.target.value === "mine"); setPage(1); }} />
          <SelectField label="حالة الإيجار" name="status" value={status} options={statusOptions}
            onChange={(event) => { setStatus(event.target.value); setPage(1); }} />
        </div>
        {list.isPending || list.isLoadingError ? (
          <ApiQueryFeedback pending={list.isPending} failed={list.isLoadingError} onRetry={() => list.refetch()} />
        ) : <>
          <DataTable caption="قائمة الإيجارات" columns={columns} getRowId={(item) => item.id}
            data={items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)}
            emptyMessage="لا توجد إيجارات لعرضها." />
          <div className="flex justify-center"><Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} /></div>
        </>}
      </Card>
      {action && <ConfirmActionDialog title={actionLabels[action.name]}
        description={`هل تريد تنفيذ هذا الإجراء للإيجار رقم ${action.id}؟`}
        actionLabel={actionLabels[action.name]} variant={action.name === "cancel" ? "danger" : "primary"}
        onConfirm={async () => { await rentalApi.changeStatus(action.id, action.name); await refreshRentals(); }}
        onClose={() => setAction(null)} />}
    </section>
  );
}
