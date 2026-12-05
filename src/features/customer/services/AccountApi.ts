import { apiData, readAllPages } from "../../../shared/api/apiData";
import type { Customer, CustomerUpdateValues } from "../types/customer";

export type WalletTransaction = {
  id: number;
  type: string;
  amount: string | number;
  createdAt?: string;
};

export const accountApi = {
  profile: () => apiData<Customer>({ url: "/users/me" }),
  updateProfile: (data: CustomerUpdateValues) =>
    apiData<Customer>({ url: "/users/me", method: "patch", data }),
  balance: () => apiData<{ walletBalance: string }>({ url: "/users/me/wallet" }),
  transactions: ({ signal, type }: { signal?: AbortSignal; type?: string }) =>
    readAllPages<WalletTransaction>("/wallet/transactions", signal, { type }),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiData<void>({ url: "/users/me/password", method: "patch", data }),
};
