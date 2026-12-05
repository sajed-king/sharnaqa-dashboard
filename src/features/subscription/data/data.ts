import type {
  SubscriptionDetails,
  SubscriptionPlan,
  SubscriptionStatus,
} from "../types/Subscription";

export const subscriptionStatusAppearance = {
  ACTIVE: {
    label: "نشط",
    variant: "success",
  },
  PAUSED: {
    label: "متوقف مؤقتاً",
    variant: "warning",
  },
  CANCELLED: {
    label: "ملغي",
    variant: "danger",
  },
  EXPIRED: {
    label: "منتهي",
    variant: "neutral",
  },
} as const;

export function getSubscriptionStatusAppearance(status: SubscriptionStatus) {
  return subscriptionStatusAppearance[status] ?? {
    label: status,
    variant: "neutral" as const,
  };
}

export const plans: SubscriptionPlan[] = [
  {
    id: 1,
    name: "الباقة الأساسية",
monthlyPrice: "100.00",
    itemsCount: 5,
  },
  {
    id: 2,
    name: "باقة الملابس اليومية",
monthlyPrice: "100.00",
    itemsCount: 8,
  },
];

export const planOptions = plans.map((plan) => ({
  value: String(plan.id),
  label: plan.name,
}));

export const subscriptionStatusOptions = [
  { value: "ACTIVE", label: "نشط" },
  { value: "PAUSED", label: "متوقف مؤقتاً" },
  { value: "CANCELLED", label: "ملغي" },
  { value: "EXPIRED", label: "منتهي" },
];

const childNames = [
  "لينا أحمد",
  "عمر خالد",
  "نور سامر",
  "آدم يوسف",
  "ريم حسن",
  "كريم علي",
  "سلمى محمود",
  "ياسر إبراهيم",
];

export const initialSubscriptions: SubscriptionDetails[] =
  childNames.map((name, index) => {
    const plan = index % 2 === 0 ? plans[0]! : plans[1]!;

    const status: SubscriptionStatus =
      index === 1
        ? "PAUSED"
        : index === 2
          ? "CANCELLED"
          : index === 3
            ? "EXPIRED"
            : "ACTIVE";

    return {
      id: index + 1,
      childId: index + 1,
      planId: plan.id,
      status,
      startDate: "2026-12-01T00:00:00.000Z",
      endDate: "2027-01-01T00:00:00.000Z",
      createdAt: "2026-12-01T09:00:00.000Z",
      updatedAt: "2026-12-01T09:00:00.000Z",

      child: {
        id: index + 1,
        name,
        birthDate: "2022-05-15T00:00:00.000Z",
        height: 105 + index,
        stylePrefs: {},
      },

      plan,
    };
  });
