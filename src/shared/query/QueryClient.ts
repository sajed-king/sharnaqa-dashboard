import { isAxiosError } from "axios";
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,

      retry: (failureCount, error) => {
        if (isAxiosError(error)) {
          const status = error.response?.status;

          // لا نكرر أخطاء الصلاحيات أو الطلبات غير الصحيحة.
          if (status && status >= 400 && status < 500) {
            return false;
          }
        }

        return failureCount < 1;
      },
    },

    mutations: {
      retry: false,
    },
  },
});