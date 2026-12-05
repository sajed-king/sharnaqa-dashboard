import { useState } from "react";
import { skipToken, useQuery } from "@tanstack/react-query";
import { Eye, ShoppingCart } from "lucide-react";

import { ApiQueryFeedback } from "../components/ui/ApiQueryFeedback";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import type { DataTableColumn } from "../components/ui/DataTable";
import { Modal } from "../components/ui/Modal";
import { PageHeader } from "../components/ui/PageHeader";
import { Pagination } from "../components/ui/Pagination";
import { ClothingImage } from "../features/clothing/components/ClothingImage";
import type { InventoryItem } from "../features/clothing/types/Clothing";
import { clothingImageSource } from "../features/clothing/utils/clothingImageSource";
import { cartApi, cartKey } from "../features/purchases/services/CartApi";
import { purchasesApi, purchasesKey } from "../features/purchases/services/PurchasesApi";
import type { Purchase } from "../features/purchases/services/PurchasesApi";

const pageSize = 10;
const priceFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

function price(value: number | string | null | undefined): string {
  if (value == null || value === "") return "—";
  const amount = Number(value);
  return Number.isFinite(amount) ? priceFormatter.format(amount) : "—";
}

function purchaseTotal(purchase: Purchase) {
  return price(purchase.total ?? purchase.totalAmount ?? purchase.totalPrice);
}

function purchaseDate(value?: string) {
  const date = Date.parse(value ?? "");
  return Number.isFinite(date) ? dateFormatter.format(date) : "—";
}

export function PurchasesPage() {
  const [page, setPage] = useState(1);
  const [purchaseId, setPurchaseId] = useState<number | null>(null);
  const history = useQuery({
    queryKey: [...purchasesKey, "list", page],
    queryFn: ({ signal }) => purchasesApi.list({ page, limit: pageSize, signal }),
  });
  const detail = useQuery({
    queryKey: [...purchasesKey, "detail", purchaseId],
    queryFn: purchaseId === null ? skipToken : ({ signal }) => purchasesApi.detail(purchaseId, signal),
  });
  const cart = useQuery({
    queryKey: cartKey,
    queryFn: cartApi.list,
    refetchOnMount: "always",
  });
  const [viewing, setViewing] = useState<InventoryItem | null>(null);
  const items = cart.data?.items ?? [];
  const purchases = items.filter((item) => item.type === "PURCHASE");
  const allItemsArePurchases = purchases.length === items.length;
  const quantity = allItemsArePurchases
    ? cart.data?.totalItems ?? 0
    : purchases.reduce((total, item) => total + item.quantity, 0);
  const total = allItemsArePurchases
    ? cart.data?.total ?? 0
    : purchases.reduce((sum, item) => sum + Number(item.totalPrice), 0);
  const viewingImages = viewing?.images?.flatMap((file) => {
    const src = clothingImageSource(file.imageUrl);
    return src ? [{ id: file.id, src }] : [];
  }) ?? [];
  const columns: DataTableColumn<Purchase>[] = [
    { id: "id", header: "رقم الشراء", cell: (purchase) => <bdi>{purchase.id}</bdi> },
    { id: "date", header: "التاريخ", cell: (purchase) => <bdi>{purchaseDate(purchase.createdAt)}</bdi> },
    { id: "status", header: "الحالة", cell: (purchase) => (
      purchase.status ? <Badge variant="neutral">{purchase.status}</Badge> : "—"
    ) },
    { id: "total", header: "الإجمالي", cell: (purchase) => <bdi>{purchaseTotal(purchase)}</bdi> },
    { id: "details", header: "التفاصيل", cell: (purchase) => (
      <Button variant="ghost" size="sm" aria-label={`عرض الشراء ${purchase.id}`}
        onClick={() => setPurchaseId(purchase.id)}>
        <Eye size={18} aria-hidden="true" />
      </Button>
    ) },
  ];

  return (
    <section dir="rtl" className="space-y-6">
      <PageHeader title="مشتريات الزبائن" description="سجل الشراء والسلة للحساب المسجّل حالياً." />

      <Card className="space-y-4 p-4 sm:p-6">
        <h2 className="text-section-title">سجل الشراء</h2>
        {history.data ? (
          <>
            <DataTable caption="سجل الشراء" data={history.data.purchases}
              columns={columns} getRowId={(purchase) => purchase.id} emptyMessage="ما في مشتريات مسجّلة لهالحساب." />
            <Pagination page={page} totalPages={history.data.pagination.totalPages} onPageChange={setPage} />
          </>
        ) : <ApiQueryFeedback pending={history.isPending} failed={history.isError} onRetry={() => history.refetch()} />}
      </Card>

      <Card className="space-y-4 p-4 sm:p-6">
        <h2 className="flex items-center gap-2 text-section-title">
          <ShoppingCart size={20} aria-hidden="true" />
          سلة الحساب الحالي
        </h2>

        {cart.isPending || cart.isLoadingError ? (
          <ApiQueryFeedback pending={cart.isPending} failed={cart.isLoadingError}
            onRetry={() => cart.refetch()} />
        ) : purchases.length > 0 ? (
          <>
            <ul className="divide-y divide-outline">
              {purchases.map((item) => {
                const product = item.clothingItem;
                const name = product?.name ?? `قطعة رقم ${item.clothingItemId ?? item.id}`;
                return (
                  <li key={item.id} className="flex items-start gap-3 py-3">
                    <ClothingImage src={clothingImageSource(product?.images?.[0]?.imageUrl)}
                      alt={name} className="size-14" />
                    <div className="min-w-0 flex-1">
                      {product ? (
                        <button type="button" className="block break-words text-start font-semibold hover:underline"
                          onClick={() => setViewing(product)}>{name}</button>
                      ) : <p className="font-semibold">{name}</p>}
                      {product && <p className="text-sm text-muted">{product.category} · {product.size}</p>}
                      <p className="text-sm text-muted">
                        الكمية <bdi>{item.quantity}</bdi> · سعر القطعة <bdi>{price(item.unitPrice)}</bdi>
                      </p>
                    </div>
                    <bdi className="shrink-0 font-medium">{price(item.totalPrice)}</bdi>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center justify-between gap-3 border-t border-outline pt-4">
              <span className="font-semibold">إجمالي قطع الشراء</span>
              <div className="flex items-center gap-2">
                <Badge variant="neutral">{quantity} قطعة</Badge>
                <bdi className="font-bold text-primary">{price(total)}</bdi>
              </div>
            </div>
          </>
        ) : <p className="py-6 text-center text-muted">ما في قطع شراء في سلة الحساب الحالي.</p>}
      </Card>

      {purchaseId !== null && (
        <Modal title={`تفاصيل الشراء رقم ${purchaseId}`} onClose={() => setPurchaseId(null)}>
          {detail.data ? <PurchaseDetails purchase={detail.data} /> : (
            <ApiQueryFeedback pending={detail.isPending} failed={detail.isError} onRetry={() => detail.refetch()} />
          )}
        </Modal>
      )}

      {viewing && (
        <Modal title={viewing.name} onClose={() => setViewing(null)}>
          {viewingImages.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {viewingImages.map((file) => <ClothingImage key={file.id} src={file.src}
                alt={viewing.name} className="aspect-square w-full" />)}
            </div>
          )}
          <dl className="mt-4 divide-y divide-outline">
            {[
              ["النوع", viewing.category],
              ["المقاس", viewing.size],
              ["الحالة", viewing.condition],
              ["سعر البيع", price(viewing.salePrice)],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-2">
                <dt className="text-muted">{label}</dt>
                <dd className="font-medium">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
    </section>
  );
}

function PurchaseDetails({ purchase }: { purchase: Purchase }) {
  const lines = purchase.items ?? (purchase.clothingItem || purchase.clothingItemId ? [purchase] : []);
  return (
    <div className="space-y-5">
      <dl className="divide-y divide-outline">
        {[
          ["التاريخ", purchaseDate(purchase.createdAt)],
          ["الحالة", purchase.status ?? "—"],
          ["الإجمالي", purchaseTotal(purchase)],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2">
            <dt className="text-muted">{label}</dt>
            <dd><bdi>{value}</bdi></dd>
          </div>
        ))}
      </dl>
      {lines.length > 0 && (
        <ul className="divide-y divide-outline">
          {lines.map((line) => {
            const product = line.clothingItem;
            const name = product?.name ?? (line.clothingItemId ? `قطعة رقم ${line.clothingItemId}` : "قطعة ملابس");
            return (
              <li key={line.id} className="flex items-center gap-3 py-3">
                <ClothingImage src={clothingImageSource(product?.images?.[0]?.imageUrl)} alt="" className="size-12" />
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium">{name}</p>
                  {product && <p className="text-sm text-muted">{[product.category, product.size].filter(Boolean).join(" · ")}</p>}
                  {line.quantity !== undefined && <p className="text-sm text-muted">الكمية <bdi>{line.quantity}</bdi></p>}
                </div>
                <bdi>{price(line.totalPrice ?? line.unitPrice)}</bdi>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
