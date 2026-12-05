import { apiData } from "../../../shared/api/apiData";
import type { InventoryItem } from "../../clothing/types/Clothing";

type PurchaseProduct = Pick<InventoryItem, "name" | "category" | "size" | "images">;
type PurchaseLine = {
  id: number;
  clothingItemId?: number | null;
  clothingItem?: PurchaseProduct | null;
  quantity?: number;
  unitPrice?: number | string | null;
  totalPrice?: number | string | null;
};

export type Purchase = PurchaseLine & {
  status?: string;
  createdAt?: string;
  total?: number | string | null;
  totalAmount?: number | string | null;
  items?: PurchaseLine[];
};

type PurchasePage = {
  purchases: Purchase[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

export const purchasesKey = ["purchases"] as const;

export const purchasesApi = {
  list: ({ page, limit, status, signal }: {
    page: number; limit: number; status?: string; signal?: AbortSignal;
  }) => apiData<PurchasePage>({ url: "/purchases", params: { page, limit, status }, signal }),
  detail: (id: number, signal?: AbortSignal) =>
    apiData<Purchase>({ url: `/purchases/${id}`, signal }),
};
