import { Navigate, Outlet } from "react-router";

import { useCurrentUser } from "../hooks/useCurrentUser";

export function GuestGuard() {
  const { data: user, isPending } = useCurrentUser();

  if (isPending) {
    return <p>جارٍ التحقق من الجلسة...</p>;
  }

  if (user?.role === "PARENT") {
    return (
      <Navigate
        to="/subscriptions"
        replace
      />
    );
  }

  return <Outlet />;
}