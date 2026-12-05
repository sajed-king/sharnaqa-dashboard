import { isAxiosError } from "axios";
import type { AxiosRequestConfig } from "axios";

import { api } from "./axios";

type ApiEnvelope<T> = { success: boolean; message: string; data: T };
type Page<T> = {
  data: T[];
  pagination?: { totalPages: number };
  meta?: { totalPages: number };
};

export async function apiData<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await api.request<ApiEnvelope<T>>(config);
  if (response.status === 204) return response.data as T;
  if (response.data?.success !== true) {
    throw new Error(response.data?.message || "استجابة الخادم غير متوقعة.");
  }
  return response.data.data;
}

export async function readAllPages<T>(
  url: string,
  signal?: AbortSignal,
  filters?: Readonly<Record<string, string | number | undefined>>,
): Promise<T[]> {
  const readPage = (page: number) =>
    apiData<Page<T>>({ url, params: { ...filters, page, limit: 10 }, signal });

  const first = await readPage(1);
  const items = [...first.data];
  const totalPages = first.pagination?.totalPages ?? first.meta?.totalPages ?? 1;
  for (let page = 2; page <= totalPages; page++) {
    const result = await readPage(page);
    items.push(...result.data);
  }
  return items;
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    return (Array.isArray(message) ? message.join("، ") : message) || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
