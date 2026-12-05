export type ChildStylePreferences = {
  style?: string;
  colors?: string[];
};

export type Child = {
  id: number;
  userId: number;
  name: string;
  birthDate: string;
  height: number;
  stylePrefs: ChildStylePreferences | null;
  createdAt: string;
  updatedAt: string;
};

export type ChildrenResponse = {
  data: Child[];
};

export type ChildResponse = {
  data: Child;
};

export type CreateChildRequest = {
  name: string;
  birthDate: string;
  height: number;
  stylePrefs?: ChildStylePreferences;
};

export type UpdateChildRequest =
  Partial<CreateChildRequest>;

export type ChildFormValues = CreateChildRequest;
