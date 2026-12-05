import axios from "axios";

import type {
  LoginRequest,
  LoginResponse,
} from "../types/auth.types";

const authApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",

  headers: {
    Accept: "application/json",
  },
});

export const authService = {
  async login(
    values: LoginRequest,
  ): Promise<LoginResponse> {
    const response = await authApi.post<LoginResponse>(
      "/auth/login",
      values,
    );

    return response.data;
  },
};
