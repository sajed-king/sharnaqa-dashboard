import { Route, Routes } from "react-router";
import { MainLayout } from "./layouts/MainLayout";
import { PageHeader } from "./components/ui/PageHeader";
import { LoginPage } from "./pages/LoginPage";
import { SubscriptionsPage } from "./pages/SubscriptionsPage";
import { BoxesPage } from "./pages/BoxesPage";
import { ClothesPage } from "./pages/ClothesPage";
import { ChildrenPage } from "./pages/ChildrenPage";
import { PlansPage } from "./pages/PlanPage";
import { AccountPage } from "./pages/AccountPage";
import { RentalsPage } from "./pages/RentalsPage";
import { OperationsPage } from "./pages/OperationsPage";
import { PurchasesPage } from "./pages/PurchasesPage";
import RequireAuth from "./features/auth/guards/RequireAuth";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<MainLayout />}>
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
          <Route path="/boxes" element={<BoxesPage />} />
          <Route path="/clothes" element={<ClothesPage />} />
          <Route path="/purchases" element={<PurchasesPage />} />
          <Route path="/children" element={<ChildrenPage />} />
          <Route path="/plans" element={<PlansPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/rentals" element={<RentalsPage />} />
          <Route path="/operations" element={<OperationsPage />} />
          <Route path="*" element={<PageHeader title="الصفحة غير موجودة" />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
