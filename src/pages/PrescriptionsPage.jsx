import React, { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import PrescriptionsView from "../components/PrescriptionsView";
import { usePharmacy } from "../context/PharmacyContext";
import { sameRxId, toRxSlug, useRouter } from "../router";

export default function PrescriptionsPage({ subView = "list", rxIdParam = null }) {
  const { navigate } = useRouter();
  const {
    prescriptions,
    medicines,
    savePrescription,
    dispenseItem,
    cancelItem,
    dispenseAll,
    createBillFromPrescription,
    notify
  } = usePharmacy();

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("All Patients");

  const activeRx = useMemo(() => {
    if (!rxIdParam) return null;
    return prescriptions.find((p) => sameRxId(p.id, rxIdParam)) || prescriptions[0] || null;
  }, [prescriptions, rxIdParam]);

  const filteredRx = useMemo(
    () =>
      prescriptions.filter(
        (p) =>
          (p.patient + " " + p.id + " " + p.uhid).toLowerCase().includes(query.toLowerCase()) &&
          (tab === "All Patients" ||
            (tab === "Upcoming" && p.status === "Pending") ||
            (tab === "Completed" && (p.status === "Completed" || p.status === "Complete")))
      ),
    [prescriptions, query, tab]
  );

  const handleSetSubView = (nextView, rxOverride = activeRx) => {
    if (nextView === "list") navigate("/prescriptions");
    else if (nextView === "new") navigate("/prescriptions/new");
    else if (nextView === "patientHistory" && rxOverride) {
      navigate(`/prescriptions/${toRxSlug(rxOverride.id)}/history`);
    } else if (nextView === "detail" && rxOverride) {
      navigate(`/prescriptions/${toRxSlug(rxOverride.id)}`);
    } else {
      navigate("/prescriptions");
    }
  };

  return (
    <>
      {subView === "list" && (
        <div className="page-heading">
          <div>
            <h1>Prescriptions</h1>
          </div>
          <button
            type="button"
            className="btn primary"
            onClick={() => navigate("/prescriptions/new")}
          >
            <Plus size={16} /> New Prescription
          </button>
        </div>
      )}

      <PrescriptionsView
        prescriptions={filteredRx}
        medicines={medicines}
        query={query}
        setQuery={setQuery}
        tab={tab}
        setTab={setTab}
        subView={subView}
        setSubView={handleSetSubView}
        activeRx={activeRx}
        setActiveRx={(rx) => {
          if (rx) navigate(`/prescriptions/${toRxSlug(rx.id)}`);
        }}
        onSavePrescription={(data) => {
          savePrescription(data);
          navigate("/prescriptions");
        }}
        onDispenseItem={dispenseItem}
        onCancelItem={cancelItem}
        onDispenseAll={dispenseAll}
        onCreateBill={(rx) => createBillFromPrescription(rx)}
        notify={notify}
      />
    </>
  );
}
