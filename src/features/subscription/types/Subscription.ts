export type SubscriptionStatus =
  | "ACTIVE"
  | "PAUSED"
  | "CANCELLED"
  | "EXPIRED";

export type SubscriptionAction =
  | "pause"
  | "resume"
  | "cancel";

export type SubscriptionPlan = {
  id: number;
  name: string;
  monthlyPrice: string;
  itemsCount: number;
};
// استجابة GET /subscriptions
export type Subscription = {
  id: number;
  childId: number;
  planId: number;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;

  child: {
    id: number;
    name: string;
  };

  plan: SubscriptionPlan;
};

// استجابة GET /subscriptions/:id
export type SubscriptionDetails = Omit<
  Subscription,
  "child"
> & {
  child: {
    id: number;
    name: string;
    birthDate: string;
    height: number;
    stylePrefs: unknown;
  };
};

export type CreateSubscriptionRequest = {
  childId: number;
  planId: number;
};

// استجابة pause وresume وcancel
export type SubscriptionActionResponse = {
  id: number;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
  updatedAt: string;
};
