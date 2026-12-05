import { Navigate, Outlet } from "react-router";

import { authStorage } from "../utils/AuthStorage";

export default function RequireAuth() {
  if (!authStorage.isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
