export type CreateBoxRequest = {
  subscriptionId: number;
  clothingItemIds: number[];
};

export type BoxItem = {
  id: number;
  boxId: number;
  clothingItemId: number;

  clothingItem: {
    id: number;
  };
};

export type BoxPreview = {
  id: number;
  subscriptionId: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  boxItems: BoxItem[];
};

export type BoxesResponse = {
  data: BoxPreview[];

  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type BoxClothingChoice = {
  id: number;
  name: string;
};