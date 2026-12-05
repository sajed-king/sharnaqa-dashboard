import { useQuery } from "@tanstack/react-query";

import { authStorage } from "../utils/AuthStorage";

import type { User } from "../types/auth.types";

export const CURRENT_USER_KEY = [
  "auth",
  "current-user",
] as const;

export function useCurrentUser() {
  function getCurrentUser(): User | null {
    if (!authStorage.isAuthenticated()) {
      return null;
    }

    return authStorage.getUser();
  }

  return useQuery<User | null>({
    queryKey: CURRENT_USER_KEY,

    queryFn: getCurrentUser,

    initialData: getCurrentUser,

    staleTime: Infinity,

    gcTime: Infinity,

    retry: false,
  });
}
