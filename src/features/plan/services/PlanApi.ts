import { apiData } from "../../../shared/api/apiData";
import type { Plan, PlanFormValues } from "../types/Plan";

export const plansKey = ["catalog-plans"] as const;

export const planApi = {
  list: () => apiData<Plan[]>({ url: "/catalog/plans" }),
  create: (data: PlanFormValues) =>
    apiData<Plan>({ method: "post", url: "/catalog/plans", data }),
  update: (id: number, data: Partial<PlanFormValues>) =>
    apiData<Plan>({ method: "patch", url: `/catalog/plans/${id}`, data }),
  remove: (id: number) =>
    apiData<void>({ method: "delete", url: `/catalog/plans/${id}` }),
};
