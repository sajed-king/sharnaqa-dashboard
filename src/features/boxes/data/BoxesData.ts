import type { BoxPreview } from "../types/Box";

export const initialBoxes: BoxPreview[] = [
  {
    id: 1,
    subscriptionId: 1,
    status: "PREPARING",
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: "2026-12-01T09:00:00.000Z",

    boxItems: [
      {
        id: 1,
        boxId: 1,
        clothingItemId: 10,
        clothingItem: {
          id: 10,
        },
      },
      {
        id: 2,
        boxId: 1,
        clothingItemId: 11,
        clothingItem: {
          id: 11,
        },
      },
    ],
  },
  {
    id: 2,
    subscriptionId: 5,
    status: "SHIPPED",
    createdAt: "2026-12-02T09:00:00.000Z",
    updatedAt: "2026-12-02T09:00:00.000Z",

    boxItems: [
      {
        id: 3,
        boxId: 2,
        clothingItemId: 12,
        clothingItem: {
          id: 12,
        },
      },
      {
        id: 4,
        boxId: 2,
        clothingItemId: 13,
        clothingItem: {
          id: 13,
        },
      },
    ],
  },
];