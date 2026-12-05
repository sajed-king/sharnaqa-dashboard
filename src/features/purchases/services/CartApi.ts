import { apiData } from "../../../shared/api/apiData";
import type { InventoryItem } from "../../clothing/types/Clothing";

type CartItem = {
  id: number;
  type: string;
  clothingItemId: number | null;
  clothingItem: InventoryItem | null;
  quantity: number;
  unitPrice: number | string;
  totalPrice: number | string;
};

export type Cart = {
  id: number | null;
  items: CartItem[];
  totalItems: number;
  total: number | string;
};

type AddCartItem =
  | { type: "PURCHASE"; clothingItemId: number }
  | { type: "RENTAL"; clothingItemId: number; startDate: string; endDate: string }
  | { type: "SUBSCRIPTION"; planId: number; childId: number };

export const cartKey = ["cart"] as const;

export const cartApi = {
  list: ({ signal }: { signal?: AbortSignal }) => apiData<Cart>({ url: "/cart", signal }),
  add: (data: AddCartItem) => apiData<unknown>({ method: "post", url: "/cart", data }),
  remove: (itemId: number) => apiData<unknown>({ method: "delete", url: `/cart/${itemId}` }),
  checkout: () => apiData<unknown>({ method: "post", url: "/checkout" }),
};
