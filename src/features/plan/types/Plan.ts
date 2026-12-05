export type Plan = {
  id: number;
  name: string;
  monthlyPrice: string;
  itemsCount: number;
  isActive: boolean;
};

export type PlanFormValues = {
  name: string;
  monthlyPrice: number;
  itemsCount: number;
  isActive: boolean;
};
