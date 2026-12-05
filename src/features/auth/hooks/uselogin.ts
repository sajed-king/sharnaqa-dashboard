import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { authApi } from "../api/authApi";

import { authStorage } from "../utils/AuthStorage";

import { CURRENT_USER_KEY } from "./useCurrentUser";

import type { LoginRequest } from "../types/auth.types";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const session = await authApi.login(credentials);

      if (session.user.role !== "ADMIN") {
        throw new Error("هذا الحساب لا يمتلك صلاحية الدخول إلى لوحة التحكم.");
      }

      return session;
    },

    onSuccess: (session) => {
      queryClient.clear();

      authStorage.setSession(session);

      queryClient.setQueryData(
        CURRENT_USER_KEY,
        session.user,
      );
    },
  });
}
