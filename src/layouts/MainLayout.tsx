import { Outlet } from "react-router";

import { PageBackground } from "../components/ui/PageBackground";
import { Sidebar } from "../components/ui/Sidebar";
import { useLogout } from "../features/auth/hooks/useLogout";

export function MainLayout() {
  const logout = useLogout();

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[13.75rem_minmax(0,1fr)] xl:grid-cols-[14.75rem_minmax(0,1fr)]">
      <Sidebar onLogout={logout} />

      <PageBackground>
        <main className="px-4 pb-20 pt-8 sm:px-8 sm:pt-12 md:pb-28 md:pt-24 xl:pt-28">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </PageBackground>
    </div>
  );
}
