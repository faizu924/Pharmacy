import React from "react";
import { Plus } from "lucide-react";
import PurchasesView from "../components/PurchasesView";
import { usePharmacy } from "../context/PharmacyContext";
import { useRouter } from "../router";

export default function PurchasesPage({ isNew = false }) {
  const { navigate } = useRouter();
  const {
    purchases,
    medicines,
    bills,
    createPurchase,
    receivePurchaseStock,
    deletePurchase,
    clearAllPurchases,
    togglePurchaseStatus,
    updateStock,
    createBill,
    notify
  } = usePharmacy();

  return (
    <>
      {!isNew && (
        <div className="page-heading purchases-page-head">
          <div>
            <h1>Purchases</h1>
            <p className="muted">Manage suppliers and incoming stocks</p>
          </div>
          <button
            type="button"
            className="btn green-solid create-order-top-btn"
            onClick={() => navigate("/purchases/new")}
          >
            <Plus size={15} /> Create Order
          </button>
        </div>
      )}

      <PurchasesView
        key={isNew ? "create" : "list"}
        purchases={purchases}
        medicines={medicines}
        bills={bills}
        isCreating={isNew}
        onSetCreating={(val) => navigate(val ? "/purchases/new" : "/purchases")}
        onCreatePurchase={(po) => {
          createPurchase(po);
          navigate("/purchases");
        }}
        onReceiveStock={receivePurchaseStock}
        onDeletePurchase={deletePurchase}
        onClearAll={clearAllPurchases}
        onToggleStatus={togglePurchaseStatus}
        onUpdateStock={updateStock}
        onCreateBill={createBill}
        onNotify={notify}
      />
    </>
  );
}
