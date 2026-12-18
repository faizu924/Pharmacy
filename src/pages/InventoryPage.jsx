import React, { useMemo, useState } from "react";
import InventoryView from "../components/InventoryView";
import { usePharmacy } from "../context/PharmacyContext";
import { useRouter } from "../router";

export default function InventoryPage({ medicineId }) {
  const { navigate } = useRouter();
  const {
    medicines,
    bills,
    openModal,
    deleteMedicine
  } = usePharmacy();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Categories");

  const selectedMedicine = useMemo(() => {
    if (!medicineId) return null;
    return medicines.find((m) => String(m.id) === String(medicineId)) || null;
  }, [medicines, medicineId]);

  const filteredMeds = useMemo(
    () =>
      medicines.filter(
        (m) =>
          (m.name + " " + m.batch + " " + m.rack).toLowerCase().includes(query.toLowerCase()) &&
          (category === "All Categories" || m.category === category)
      ),
    [medicines, query, category]
  );

  return (
    <>
      {!selectedMedicine && (
        <div className="page-heading">
          <div>
            <h1>Medicine Inventory</h1>
          </div>
        </div>
      )}

      <InventoryView
        medicines={filteredMeds}
        query={query}
        setQuery={setQuery}
        category={category}
        setCategory={setCategory}
        selectedMedicine={selectedMedicine}
        onSelectMedicine={(med) =>
          navigate(med ? `/medicine-inventory/${med.id}` : "/medicine-inventory")
        }
        openModal={openModal}
        onDeleteMedicine={(id) => {
          deleteMedicine(id);
          navigate("/medicine-inventory");
        }}
        onViewInvoice={(invNo, patientName) => {
          const found = bills.find((b) => b.id === invNo);
          openModal(
            "billDetail",
            found || {
              id: invNo,
              patient: patientName,
              date: "15 May 2025",
              time: "10:30 Am",
              total: 450,
              status: "Paid"
            }
          );
        }}
      />
    </>
  );
}
