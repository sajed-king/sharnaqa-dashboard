import { apiData } from "../../shared/api/apiData";

export type OperationKind = "exchanges" | "cleaning-record" | "trade-in";
export type CleaningStatus = "IN_PROGRESS" | "COMPLETED" | "FAILED";

export type OperationRecord = {
  id: number;
  status?: string;
  createdAt?: string;
  subscriptionId?: number;
  oldBoxId?: number;
  newBoxId?: number | null;
  reason?: string;
  clothingItemId?: number;
  method?: string;
  cleanedAt?: string;
  userId?: number;
  description?: string;
  creditValue?: number | string;
};

type OperationPayloads = {
  exchanges: { subscriptionId: number; oldBoxId: number; reason: string };
  "cleaning-record": { clothingItemId: number; method: string; cleanedAt: string; status: CleaningStatus };
  "trade-in": { userId: number; description: string; creditValue: number; status: string };
};

export const operationsKey = ["operations"] as const;

export const operationsApi = {
  list: (kind: OperationKind, signal?: AbortSignal) =>
    apiData<OperationRecord[]>({ url: `/${kind}`, signal }),
  detail: (kind: OperationKind, id: number, signal?: AbortSignal) =>
    apiData<OperationRecord>({ url: `/${kind}/${id}`, signal }),
  create: <K extends OperationKind>(kind: K, data: OperationPayloads[K]) =>
    apiData<OperationRecord>({ url: `/${kind}`, method: "post", data }),
  remove: (kind: OperationKind, id: number) =>
    apiData<void>({
      url: kind === "exchanges" ? `/exchanges/${id}/cancel` : `/${kind}/${id}`,
      method: kind === "exchanges" ? "patch" : "delete",
    }),
};
