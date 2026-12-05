import type {
  BoxPreview,
  BoxClothingChoice,
  BoxSubscriptionChoice,
} from "../types/BoxesReview";

// إعادة التصدير حتى تبقى الاستيرادات السابقة شغالة.
export {
  boxStatusAppearance,
  boxStatusOptions,
  getBoxStatusAppearance,
} from "./BoxStatusData";

export const subscriptionChoices: BoxSubscriptionChoice[] = [
  {
    id: 1,
    status: "ACTIVE",

    child: {
      id: 1,
      name: "لينا أحمد",
    },

    plan: {
      id: 1,
      name: "الباقة الأساسية",
      itemsCount: 5,
    },
  },
  {
    id: 5,
    status: "ACTIVE",

    child: {
      id: 5,
      name: "ريم حسن",
    },

    plan: {
      id: 1,
      name: "الباقة الأساسية",
      itemsCount: 5,
    },
  },
  {
    id: 2,
    status: "PAUSED",

    child: {
      id: 2,
      name: "عمر خالد",
    },

    plan: {
      id: 2,
      name: "باقة الملابس اليومية",
      itemsCount: 8,
    },
  },
];

export const clothingChoices: BoxClothingChoice[] = [
  {
    id: 10,
    name: "قميص قطني",
  },
  {
    id: 11,
    name: "بنطال أزرق",
  },
  {
    id: 12,
    name: "سترة شتوية",
  },
  {
    id: 13,
    name: "فستان أطفال",
  },
  {
    id: 14,
    name: "كنزة قطنية",
  },
  {
    id: 15,
    name: "قميص أبيض",
  },
  {
    id: 16,
    name: "بنطال قطني",
  },
  {
    id: 17,
    name: "سترة خضراء",
  },
  {
    id: 18,
    name: "كنزة صوفية",
  },
  {
    id: 19,
    name: "جاكيت أطفال",
  },
];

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
