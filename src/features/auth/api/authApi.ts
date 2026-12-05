import { api } from "../../../shared/api/axios";
import { apiData } from "../../../shared/api/apiData";

import type {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  LoginData,
} from "../types/auth.types";

export const authApi = {
  register(data: RegisterRequest) {
    return apiData<unknown>({ method: "post", url: "/auth/register", data });
  },
  async login(
    credentials: LoginRequest,
  ): Promise<LoginData> {
    const response = await api.post<LoginResponse>(
      "/auth/login",
      credentials,
    );

    if (!response.data.success) {
      throw new Error(response.data.message);
    }

    if (!response.data.data?.accessToken || !response.data.data.refreshToken || !response.data.data.user) {
      throw new Error("استجابة تسجيل الدخول غير مكتملة.");
    }

    return response.data.data;
  },
  endSessions(scope: "all" | "others") {
    return apiData<void>({ method: "post", url: `/auth/logout-${scope}` });
  },
};
