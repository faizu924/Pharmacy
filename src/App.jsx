import React from "react";
import { Check } from "lucide-react";
import HeaderNav from "./components/HeaderNav";
import Modals from "./components/Modals";
import { PharmacyProvider, usePharmacy } from "./context/PharmacyContext";
import { RouterProvider, useRouter } from "./router";
import DashboardPage from "./pages/DashboardPage";
import InventoryPage from "./pages/InventoryPage";
import PrescriptionsPage from "./pages/PrescriptionsPage";
import BillingPage from "./pages/BillingPage";
import PurchasesPage from "./pages/PurchasesPage";
import StockPage from "./pages/StockPage";
import ReportsPage from "./pages/ReportsPage";

function RouteView() {
  const { pathname } = useRouter();

  if (pathname === "/" || pathname === "/dashboard") {
    return <DashboardPage />;
  }

  if (pathname === "/medicine-inventory") {
    return <InventoryPage />;
  }
  if (pathname.startsWith("/medicine-inventory/")) {
    const id = pathname.slice("/medicine-inventory/".length);
    return <InventoryPage medicineId={id} />;
  }

  if (pathname === "/prescriptions") {
    return <PrescriptionsPage subView="list" />;
  }
  if (pathname === "/prescriptions/new") {
    return <PrescriptionsPage subView="new" />;
  }
  if (pathname.startsWith("/prescriptions/")) {
    const rest = pathname.slice("/prescriptions/".length);
    if (rest.endsWith("/history")) {
      const rxId = rest.slice(0, -"/history".length);
      return <PrescriptionsPage subView="patientHistory" rxIdParam={rxId} />;
    }
    return <PrescriptionsPage subView="detail" rxIdParam={rest} />;
  }

  if (pathname === "/sales-billing") {
    return <BillingPage />;
  }

  if (pathname === "/purchases") {
    return <PurchasesPage isNew={false} />;
  }
  if (pathname === "/purchases/new") {
    return <PurchasesPage isNew={true} />;
  }

  if (pathname === "/stock-management") {
    return <StockPage />;
  }

  if (pathname === "/reports") {
    return <ReportsPage />;
  }

  return <DashboardPage />;
}

function AppShell() {
  const {
    lowStock,
    notify,
    openModal,
    notice,
    modal,
    setModal,
    selected,
    saveMedicine,
    updateStock,
    markBillPaid
  } = usePharmacy();

  return (
    <div className={`app ${modal ? "has-modal" : ""}`}>
      <HeaderNav
        lowStockCount={lowStock.length}
        onNotify={notify}
        onOpenSettings={() => openModal("settings")}
      />

      <main className="main">
        <RouteView />
      </main>

      {notice && (
        <div className="toast">
          <Check size={16} />
          {notice}
        </div>
      )}

      {modal && (
        <Modals
          type={modal}
          selected={selected}
          onClose={() => setModal(null)}
          onSaveMedicine={saveMedicine}
          onAdjustStock={updateStock}
          onPayBill={markBillPaid}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <PharmacyProvider>
        <AppShell />
      </PharmacyProvider>
    </RouterProvider>
  );
}
