import type { ClothingItem } from "../types/Clothing";

export const clothingCategoryOptions = [
  { value: "SHIRT", label: "قميص" },
  { value: "PANTS", label: "بنطال" },
  { value: "JACKET", label: "سترة" },
  { value: "DRESS", label: "فستان" },
];

export const clothingSizeOptions = [
  { value: "2Y", label: "2Y" },
  { value: "3Y", label: "3Y" },
  { value: "4Y", label: "4Y" },
  { value: "5Y", label: "5Y" },
  { value: "6Y", label: "6Y" },
];

export const clothingColorOptions = [
  { value: "BEIGE", label: "بيج" },
  { value: "BLUE", label: "أزرق" },
  { value: "NAVY", label: "كحلي" },
  { value: "PINK", label: "وردي" },
  { value: "WHITE", label: "أبيض" },
  { value: "GREEN", label: "أخضر" },
];

export const initialClothingItems: ClothingItem[] = [
  {
    id: "item-1",
    name: "قميص قطني",
    category: "SHIRT",
    size: "3Y",
    color: "BEIGE",
    imageUrl: "/images/clothes/beige-shirt.webp",
  },
  {
    id: "item-2",
    name: "بنطال قطني",
    category: "PANTS",
    size: "4Y",
    color: "BLUE",
    imageUrl: "/images/clothes/blue-pants.webp",
  },
  {
    id: "item-3",
    name: "سترة قطنية",
    category: "JACKET",
    size: "3Y",
    color: "NAVY",
    imageUrl: "/images/clothes/navy-jacket.webp",
  },
  {
    id: "item-4",
    name: "قميص قطني",
    category: "SHIRT",
    size: "4Y",
    color: "PINK",
    imageUrl: "/images/clothes/pink-shirt.webp",
  },
  {
    id: "item-5",
    name: "فستان أطفال",
    category: "DRESS",
    size: "5Y",
    color: "PINK",
    imageUrl: "",
  },
  {
    id: "item-6",
    name: "قميص أبيض",
    category: "SHIRT",
    size: "2Y",
    color: "WHITE",
    imageUrl: "",
  },
  {
    id: "item-7",
    name: "سترة خضراء",
    category: "JACKET",
    size: "6Y",
    color: "GREEN",
    imageUrl: "",
  },
  {
    id: "item-8",
    name: "بنطال أزرق",
    category: "PANTS",
    size: "5Y",
    color: "BLUE",
    imageUrl: "",
  },
];