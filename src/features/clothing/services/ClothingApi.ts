import { apiData, readAllPages } from "../../../shared/api/apiData";
import type { CreatedClothingItem, CreateClothingItemRequest, InventoryItem } from "../types/Clothing";

export const clothingKey = ["clothing-items"] as const;
export const catalogItemsKey = ["catalog-items"] as const;

export const clothingApi = {
  list: ({ signal, status }: { signal?: AbortSignal; status?: string }) =>
    readAllPages<InventoryItem>("/clothing-item", signal, { status }),
  catalog: ({ signal }: { signal?: AbortSignal }) =>
    readAllPages<InventoryItem>("/catalog/items", signal),
  detail: (id: number, signal?: AbortSignal) =>
    apiData<InventoryItem>({ url: `/clothing-item/${id}`, signal }),
  create: (data: CreateClothingItemRequest) =>
    apiData<CreatedClothingItem>({ method: "post", url: "/clothing-item", data }),
  uploadImages: (id: number, images: readonly File[]) => {
    const data = new FormData();
    for (const image of images) data.append("images", image);
    return apiData<unknown>({
      method: "post",
      url: `/clothing-item/${id}/images`,
      data,
      headers: { "Content-Type": undefined },
    });
  },
  remove: (id: number) => apiData<void>({ method: "delete", url: `/clothing-item/${id}` }),
};
