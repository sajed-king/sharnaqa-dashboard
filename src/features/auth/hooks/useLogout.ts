import { useQueryClient } from "@tanstack/react-query";

import { useNavigate } from "react-router";

import { authStorage } from "../utils/AuthStorage";

import { CURRENT_USER_KEY } from "./useCurrentUser";

export function useLogout() {
  const queryClient = useQueryClient();

  const navigate = useNavigate();

  function logout() {
    authStorage.clearSession();

    queryClient.clear();

    queryClient.setQueryData(
      CURRENT_USER_KEY,
      null,
    );

    navigate("/", {
      replace: true,
    });
  }

  return logout;
}