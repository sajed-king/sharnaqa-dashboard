import type { Plan } from "../types/Plan";

export const initialPlans: Plan[] = [
  {
    id: 1,
    name: "الباقة الأساسية",
    monthlyPrice: "25",
    itemsCount: 5,
    isActive: true,
  },
  {
    id: 2,
    name: "الباقة المتوسطة",
    monthlyPrice: "45",
    itemsCount: 10,
    isActive: true,
  },
  {
    id: 3,
    name: "الباقة المميزة",
    monthlyPrice: "65",
    itemsCount: 15,
    isActive: true,
  },
  {
    id: 4,
    name: "الباقة العائلية",
    monthlyPrice: "85",
    itemsCount: 20,
    isActive: false,
  },
];

export const planStatusOptions = [
  {
    value: "true",
    label: "نشطة",
  },
  {
    value: "false",
    label: "غير نشطة",
  },
];