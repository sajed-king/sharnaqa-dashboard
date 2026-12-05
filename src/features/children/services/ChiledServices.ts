import { apiData } from "../../../shared/api/apiData";

import type {
  Child,
  CreateChildRequest,
  UpdateChildRequest,
} from "../types/child";

export async function getChildren(): Promise<Child[]> {
  return apiData<Child[]>({ url: "/children" });
}

export async function getChild(id: number): Promise<Child> {
  return apiData<Child>({ url: `/children/${id}` });
}

export async function createChild(values: CreateChildRequest): Promise<void> {
  await apiData<Child>({ url: "/children", method: "post", data: values });
}

export async function updateChild(id: number, values: UpdateChildRequest): Promise<void> {
  await apiData<Child>({ url: `/children/${id}`, method: "patch", data: values });
}

export async function deleteChild(id: number): Promise<void> {
  await apiData<void>({ url: `/children/${id}`, method: "delete" });
}
