import React from "react";
import BillingView from "../components/BillingView";
import { usePharmacy } from "../context/PharmacyContext";

export default function BillingPage() {
  const { bills, medicines, createBill, openModal, notify, billDraft, setBillDraft } = usePharmacy();

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Sales &amp; Billing</h1>
        </div>
      </div>

      <BillingView
        bills={bills}
        medicines={medicines}
        billDraft={billDraft}
        onClearDraft={() => setBillDraft(null)}
        onCreateBill={createBill}
        openModal={openModal}
        notify={notify}
      />
    </>
  );
}
