import React from "react";
import DashboardView from "../components/DashboardView";
import { usePharmacy } from "../context/PharmacyContext";
import { toRxSlug, useRouter } from "../router";

const PAGE_ROUTES = {
  "Dashboard": "/dashboard",
  "Medicine Inventory": "/medicine-inventory",
  "Prescriptions": "/prescriptions",
  "Sales & Billing": "/sales-billing",
  "Purchases": "/purchases",
  "Stock Management": "/stock-management",
  "Reports": "/reports"
};

export default function DashboardPage() {
  const { navigate } = useRouter();
  const {
    medicines,
    prescriptions,
    purchases,
    lowStock,
    expiring,
    sales,
    openModal,
    period,
    setPeriod
  } = usePharmacy();

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Pharmacy Dashboard</h1>
          <span>Welcome back Dr. Smith</span>
        </div>
      </div>

      <DashboardView
        medicines={medicines}
        prescriptions={prescriptions}
        purchases={purchases}
        lowStock={lowStock}
        expiring={expiring}
        sales={sales}
        go={(name) => navigate(PAGE_ROUTES[name] || "/dashboard")}
        openModal={openModal}
        onViewPrescription={(rx) => navigate(`/prescriptions/${toRxSlug(rx.id)}`)}
        period={period}
        setPeriod={setPeriod}
      />
    </>
  );
}
