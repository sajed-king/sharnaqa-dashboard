export const boxStatusAppearance = {
  PENDING: {
    label: "قيد الانتظار",
    variant: "warning",
  },
  PREPARING: {
    label: "قيد التجهيز",
    variant: "warning",
  },
  SHIPPED: {
    label: "تم الشحن",
    variant: "info",
  },
  DELIVERED: {
    label: "تم التوصيل",
    variant: "success",
  },
} as const;

export const boxStatusOptions = [
  { value: "PENDING", label: "قيد الانتظار" },
  { value: "PREPARING", label: "قيد التجهيز" },
  { value: "SHIPPED", label: "تم الشحن" },
  { value: "DELIVERED", label: "تم التوصيل" },
];

export function canEditBoxItems(status: string) {
  return status === "PREPARING" || status === "PENDING";
}

export function getBoxStatusAppearance(status: string) {
  switch (status) {
    case "PENDING":
      return boxStatusAppearance.PENDING;
    case "PREPARING":
      return boxStatusAppearance.PREPARING;

    case "SHIPPED":
      return boxStatusAppearance.SHIPPED;

    case "DELIVERED":
      return boxStatusAppearance.DELIVERED;

    default:
      return {
        label: status,
        variant: "neutral",
      } as const;
  }
}
