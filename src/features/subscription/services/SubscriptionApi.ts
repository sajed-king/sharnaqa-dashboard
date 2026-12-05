import { apiData, readAllPages } from "../../../shared/api/apiData";
import type {
  CreateSubscriptionRequest,
  Subscription,
  SubscriptionAction,
  SubscriptionActionResponse,
  SubscriptionDetails,
  SubscriptionPlan,
} from "../types/Subscription";

export const subscriptionsKey = ["subscriptions"] as const;
export const subscriptionPlansKey = ["subscription-plans"] as const;

type SubscriptionListOptions = {
  signal?: AbortSignal;
  status?: string;
  childId?: number;
};

export const subscriptionApi = {
  list: ({ signal, status, childId }: SubscriptionListOptions) =>
    readAllPages<Subscription>("/subscriptions", signal, { status, childId }),
  plans: () => apiData<SubscriptionPlan[]>({ url: "/subscriptions/plans" }),
  detail: (id: number, signal?: AbortSignal) =>
    apiData<SubscriptionDetails>({ url: `/subscriptions/${id}`, signal }),
  create: (data: CreateSubscriptionRequest) =>
    apiData<Subscription>({ method: "post", url: "/subscriptions", data }),
  changeStatus: ({ id, action }: { id: number; action: SubscriptionAction }) =>
    apiData<SubscriptionActionResponse>({
      method: "patch",
      url: `/subscriptions/${id}/${action}`,
    }),
};
