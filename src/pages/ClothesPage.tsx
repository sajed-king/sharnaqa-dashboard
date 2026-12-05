import { useState } from "react";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Plus, Trash2 } from "lucide-react";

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

import { ClothingForm } from "../features/clothing/components/ClothingForm";
import { ClothingImage } from "../features/clothing/components/ClothingImage";
import { catalogItemsKey, clothingApi, clothingKey } from "../features/clothing/services/ClothingApi";
import type {
  CreateClothingItemRequest,
  InventoryItem,
} from "../features/clothing/types/Clothing";
import { clothingImageSource } from "../features/clothing/utils/clothingImageSource";

const PAGE_SIZE = 4;
const statusLabels: Record<string, string> = {
  AVAILABLE: "متاحة",
  IN_BOX: "في بوكس",
  RENTED: "مؤجرة",
  SOLD: "مباعة",
  CLEANING: "قيد التنظيف",
  DAMAGED: "تالفة",
};
const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }));
const conditionLabels: Record<string, string> = { GOOD: "جيدة", NEW: "جديدة" };

function asOptions(values: string[]) {
  return [...new Set(values)].sort().map((value) => ({ value, label: value }));
}

export function ClothesPage() {
  const queryClient = useQueryClient();
  const [showCatalog, setShowCatalog] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<InventoryItem | null>(null);
  const inventory = useQuery({
    queryKey: clothingKey,
    queryFn: clothingApi.list,
    enabled: !showCatalog,
  });
  const selectedList = useQuery({
    queryKey: showCatalog ? catalogItemsKey : [...clothingKey, { status }],
    queryFn: showCatalog ? clothingApi.catalog : ({ signal }) => clothingApi.list({ signal, status }),
    enabled: showCatalog || Boolean(status),
  });
  const list = showCatalog || status ? selectedList : inventory;
  const details = useQuery({
    queryKey: [...clothingKey, viewing],
    queryFn: viewing === null ? skipToken : ({ signal }) => clothingApi.detail(viewing, signal),
  });
  const items = list.data ?? [];
  const optionItems = showCatalog ? items : inventory.data ?? items;
  const term = search.trim().toLocaleLowerCase("ar");
  const matching = items.filter((item) =>
    item.name.toLocaleLowerCase("ar").includes(term) &&
    (!category || item.category === category) &&
    (!size || item.size === size),
  );
  const totalPages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const item = details.data;

  async function create(values: CreateClothingItemRequest) {
    const created = await clothingApi.create(values);
    setSearch("");
    setCategory("");
    setSize("");
    setStatus("");
    setPage(1);
    void refreshClothing();
    return created.id;
  }

  async function uploadImages(id: number, images: readonly File[]) {
    await clothingApi.uploadImages(id, images);
    await refreshClothing();
  }

  async function refreshClothing() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: clothingKey }),
      queryClient.invalidateQueries({ queryKey: catalogItemsKey }),
    ]);
  }

  const columns: DataTableColumn<InventoryItem>[] = [
    { id: "name", header: "القطعة", cell: (item) => (
      <div className="flex items-center gap-3">
        <ClothingImage src={clothingImageSource(item.images?.[0]?.imageUrl)} alt="" className="size-11" />
        <span>{item.name}</span>
      </div>
    ) },
    { id: "category", header: "النوع", cell: (item) => item.category },
    { id: "size", header: "المقاس", cell: (item) => <bdi>{item.size}</bdi> },
    { id: "status", header: "التوفر", cell: (item) => (
      <Badge variant={item.status === "AVAILABLE" ? "success" : "neutral"}>
        {statusLabels[item.status] ?? item.status}
      </Badge>
    ) },
    ...(showCatalog ? [] : [{ id: "actions", header: "الإجراءات", cell: (item: InventoryItem) => (
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" aria-label={`عرض ${item.name}`} onClick={() => setViewing(item.id)}>
          <Eye size={18} aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="sm" aria-label={`حذف ${item.name}`} onClick={() => setDeleting(item)}>
          <Trash2 size={18} aria-hidden="true" />
        </Button>
      </div>
    ) }]),
  ];

  return (
    <section dir="rtl" className="space-y-6">
      <PageHeader title={showCatalog ? "كتالوج الملابس" : "الملابس"} actions={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => {
            setShowCatalog(!showCatalog);
            setSearch("");
            setCategory("");
            setSize("");
            setStatus("");
            setPage(1);
          }}>{showCatalog ? "عرض المخزون" : "معاينة الكتالوج"}</Button>
          {!showCatalog && <Button onClick={() => setCreating(true)}>
            <Plus size={18} aria-hidden="true" />إضافة قطعة
          </Button>}
        </div>
      } />
      <Card className={`grid items-end gap-4 p-5 sm:grid-cols-2 ${showCatalog ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
        <SearchInput label="البحث عن قطعة" value={search} placeholder="ابحث باسم القطعة"
          onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
        <SelectField label="النوع" options={asOptions(optionItems.map((item) => item.category))}
          value={category} emptyLabel="الكل"
          onChange={(event) => { setCategory(event.target.value); setPage(1); }} />
        <SelectField label="المقاس" options={asOptions(optionItems.map((item) => item.size))}
          value={size} emptyLabel="الكل"
          onChange={(event) => { setSize(event.target.value); setPage(1); }} />
        {!showCatalog && (
          <SelectField label="حالة القطعة" name="status" options={statusOptions} value={status}
            onChange={(event) => { setStatus(event.target.value); setPage(1); }} />
        )}
      </Card>
      <Card className="p-4">
        {list.isPending || list.isLoadingError ? (
          <ApiQueryFeedback pending={list.isPending} failed={list.isLoadingError} onRetry={() => list.refetch()} />
        ) : (
          <>
            <DataTable caption="قائمة قطع الملابس"
              data={matching.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)}
              columns={columns} getRowId={(item) => item.id} emptyMessage="ما في قطع ملابس تطابق البحث." />
            <div className="flex justify-center py-4">
              <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
            </div>
          </>
        )}
      </Card>
      {creating && <ClothingForm onCreate={create} onUpload={uploadImages} onClose={() => setCreating(false)} />}
      {viewing !== null && (
        <Modal title="تفاصيل القطعة" onClose={() => setViewing(null)}>
          {item ? <>
            {Boolean(item.images?.length) && (
              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {item.images?.map((image) => <ClothingImage key={image.id}
                  src={clothingImageSource(image.imageUrl)} alt={item.name} className="aspect-square w-full" />)}
              </div>
            )}
            <dl className="divide-y divide-outline">
              {[
                ["رقم القطعة", item.id], ["الاسم", item.name], ["النوع", item.category],
                ["المقاس", item.size], ["الحالة", conditionLabels[item.condition] ?? item.condition],
                ["التوفر", statusLabels[item.status] ?? item.status],
                ["سعر البيع", item.salePrice ?? "—"], ["سعر الإيجار", item.rentPrice ?? "—"],
                ["رقم الاستبدال", item.sourceTradeInId ?? "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 py-2">
                  <dt className="text-muted">{label}</dt><dd>{value}</dd>
                </div>
              ))}
            </dl>
          </> : <ApiQueryFeedback pending={details.isPending} failed={details.isError} onRetry={() => details.refetch()} />}
        </Modal>
      )}
      {deleting && <ConfirmActionDialog title="حذف قطعة"
        description={`هل تريد حذف قطعة «${deleting.name}»؟`} actionLabel="حذف القطعة"
        onConfirm={async () => {
          await clothingApi.remove(deleting.id);
          await refreshClothing();
        }}
        onClose={() => setDeleting(null)} />}
    </section>
  );
}
