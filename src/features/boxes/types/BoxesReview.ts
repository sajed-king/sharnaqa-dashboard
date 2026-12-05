export type CreateBoxRequest = {
  subscriptionId: number;
  clothingItemIds: number[];
};

export type UpdateBoxItemsRequest = Pick<CreateBoxRequest, "clothingItemIds">;

export type BoxItem = {
  id: number;
  boxId: number;
  clothingItemId: number;

  clothingItem: {
    id: number;
    name?: string;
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

// بيانات مختصرة للاختيار داخل النموذج التجريبي.
export type BoxClothingChoice = {
  id: number;
  name: string;
  size?: string;
};

export type BoxSubscriptionChoice = {
  id: number;
  status: string;

  child: {
    id: number;
    name: string;
  };

  plan: {
    id: number;
    name: string;
    itemsCount: number;
  };
};
