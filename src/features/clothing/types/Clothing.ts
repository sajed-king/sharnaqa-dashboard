export type ClothingItem = {
  id: string;
  name: string;
  category: string;
  size: string;
  color: string;
  imageUrl: string;
};

export type ClothingFormValues = Omit<ClothingItem, "id">;

export type CreateClothingItemRequest = {
  name: string;
  category: string;
  size: string;
  condition: string;
  salePrice: number;
  rentPrice: number;
  status: string;
  sourceTradeInId?: number;
};

type InventoryItemImage = { id: number; imageUrl: string };

export type InventoryItem = Omit<CreateClothingItemRequest, "salePrice" | "rentPrice" | "sourceTradeInId"> & {
  id: number;
  salePrice: string | null;
  rentPrice: string | null;
  sourceTradeInId: number | null;
  images?: InventoryItemImage[];
};

export type CreatedClothingItem = InventoryItem & {
  salePrice: string;
  rentPrice: string;
  createdAt: string;
  updatedAt: string;
  images: InventoryItemImage[];
};
