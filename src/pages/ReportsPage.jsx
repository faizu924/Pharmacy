import React from "react";
import ReportsView from "../components/ReportsView";
import { usePharmacy } from "../context/PharmacyContext";

export default function ReportsPage() {
  const {
    medicines,
    expiring,
    bills,
    purchases,
    sales,
    period,
    setPeriod,
    openModal
  } = usePharmacy();

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Reports</h1>
          <span className="sub-inline-block">Analyse Pharmacy performance</span>
        </div>
      </div>

      <ReportsView
        medicines={medicines}
        expiring={expiring}
        bills={bills}
        purchases={purchases}
        sales={sales}
        period={period}
        setPeriod={setPeriod}
        openModal={openModal}
      />
    </>
  );
}
