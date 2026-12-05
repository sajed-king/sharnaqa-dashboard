import { apiData, readAllPages } from "../../../shared/api/apiData";
import type { UserRole } from "../../auth/types/auth.types";
import type { BoxPreview, CreateBoxRequest, UpdateBoxItemsRequest } from "../types/BoxesReview";

export const boxesKey = ["boxes"] as const;

const actions = {
  ship: { key: "ship", label: "شحن البوكس" },
  "confirm-receipt": { key: "confirm-receipt", label: "تأكيد الاستلام" },
  "request-pickup": { key: "request-pickup", label: "طلب استلام البوكس للإرجاع" },
  return: { key: "return", label: "تأكيد إرجاع البوكس" },
} as const;
export type BoxShippingAction = (typeof actions)[keyof typeof actions];

export function boxShippingActions(status: string, role?: UserRole): BoxShippingAction[] {
  switch (status) {
    case "PENDING":
    case "PREPARING": return [actions.ship];
    case "SHIPPED": return role === "PARENT" ? [actions["confirm-receipt"]] : [];
    case "DELIVERED": return [actions["request-pickup"], actions.return];
    case "PICKUP_REQUESTED": return [actions.return];
    default: return [];
  }
}

export const boxApi = {
  list: ({ signal }: { signal?: AbortSignal }) => readAllPages<BoxPreview>("/boxes", signal),
  detail: async (id: number, signal?: AbortSignal) => {
    const box = await apiData<BoxPreview>({ url: `/boxes/${id}`, signal });
    return { ...box, boxItems: box.boxItems ?? [] };
  },
  create: (data: CreateBoxRequest) => apiData<BoxPreview>({ method: "post", url: "/boxes", data }),
  updateItems: (id: number, data: UpdateBoxItemsRequest) =>
    apiData<BoxPreview>({ method: "patch", url: `/boxes/${id}/items`, data }),
  shipping: (id: number, signal?: AbortSignal) =>
    apiData<{ status?: string } | null>({ url: `/shipping/boxes/${id}`, signal }),
  shippingAction: (id: number, action: BoxShippingAction["key"]) => apiData<void>({
    method: action === "confirm-receipt" || action === "request-pickup" ? "post" : "patch",
    url: action === "confirm-receipt"
      ? `/boxes/${id}/confirm-receipt`
      : `/shipping/boxes/${id}/${action}`,
  }),
};
