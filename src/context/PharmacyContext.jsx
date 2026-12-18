import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  daysLeft,
  initialBills,
  initialMedicines,
  initialPrescriptions,
  initialPurchases
} from "../data/mockData";

const PharmacyContext = createContext(null);

function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

export function PharmacyProvider({ children }) {
  const [medicines, setMedicines] = useState(() => load("bl_v2_medicines", initialMedicines));
  const [prescriptions, setPrescriptions] = useState(() => load("bl_v2_prescriptions", initialPrescriptions));
  const [purchases, setPurchases] = useState(() => load("bl_v3_purchases", initialPurchases));
  const [bills, setBills] = useState(() => load("bl_v2_bills", initialBills));

  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [billDraft, setBillDraft] = useState(null);
  const [period, setPeriod] = useState("This week");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem("bl_v2_medicines", JSON.stringify(medicines));
  }, [medicines]);
  useEffect(() => {
    localStorage.setItem("bl_v2_prescriptions", JSON.stringify(prescriptions));
  }, [prescriptions]);
  useEffect(() => {
    localStorage.setItem("bl_v3_purchases", JSON.stringify(purchases));
  }, [purchases]);
  useEffect(() => {
    localStorage.setItem("bl_v2_bills", JSON.stringify(bills));
  }, [bills]);

  const lowStock = useMemo(() => medicines.filter((m) => m.stock <= m.min), [medicines]);
  const expiring = useMemo(
    () =>
      medicines.filter((m) => {
        const d = daysLeft(m.expiry);
        return d >= 0 && d <= 30;
      }),
    [medicines]
  );

  const sales = useMemo(
    () => bills.slice(initialBills.length).reduce((s, b) => s + Number(b.total || 0), 0) + 171500,
    [bills]
  );

  const notify = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  };

  const openModal = (type, item = null) => {
    setSelected(item);
    setModal(type);
  };

  const saveMedicine = (data) => {
    const obj = {
      ...data,
      id: data.id || Date.now(),
      stock: Number(data.stock),
      min: Number(data.min),
      purchase: Number(data.purchase),
      mrp: Number(data.mrp || data.purchase),
      salePrice: Number(data.salePrice || data.mrp || data.purchase)
    };
    setMedicines((old) => (data.id ? old.map((m) => (m.id === data.id ? obj : m)) : [obj, ...old]));
    setModal(null);
    notify(data.id ? "Medicine updated" : "Medicine added to inventory");
  };

  const deleteMedicine = (id) => {
    setMedicines((old) => old.filter((m) => m.id !== id));
    setModal(null);
    notify("Medicine deleted");
  };

  const updateStock = (id, delta) => {
    setMedicines((old) =>
      old.map((m) => (m.id === id ? { ...m, stock: Math.max(0, Number(m.stock) + delta) } : m))
    );
    notify("Stock quantity updated");
  };

  const savePrescription = (data) => {
    const newRx = {
      ...data,
      id: `RX - ${1001 + prescriptions.length}`,
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      status: "Pending",
      avatarColor: "#14836f",
      previousPrescriptions: []
    };
    setPrescriptions((old) => [newRx, ...old]);
    notify("Prescription saved");
    return newRx;
  };

  const dispenseItem = (rxId, itemIdx) => {
    let toggledName = "";
    let nextDispensed = false;
    let qtyChange = 0;

    setPrescriptions((old) =>
      old.map((rx) => {
        if (rx.id !== rxId) return rx;
        const nextItems = (rx.items || []).map((it, idx) => {
          if (idx !== itemIdx) return it;
          toggledName = it.name;
          nextDispensed = !it.dispensed;
          qtyChange = nextDispensed ? -Number(it.qty || 0) : Number(it.qty || 0);
          return { ...it, dispensed: nextDispensed, cancelled: false };
        });
        const allDone = nextItems.length > 0 && nextItems.every((i) => i.dispensed || i.cancelled);
        return { ...rx, items: nextItems, status: allDone ? "Completed" : "Pending" };
      })
    );

    if (toggledName && qtyChange !== 0) {
      setMedicines((old) =>
        old.map((m) =>
          m.name === toggledName ? { ...m, stock: Math.max(0, Number(m.stock) + qtyChange) } : m
        )
      );
      notify(nextDispensed ? `${toggledName} dispensed` : `${toggledName} marked pending`);
    }
  };

  const cancelItem = (rxId, itemIdx) => {
    let targetName = "";
    let wasDispensed = false;
    let nextCancelled = false;
    let qtyRestore = 0;

    setPrescriptions((old) =>
      old.map((rx) => {
        if (rx.id !== rxId) return rx;
        const nextItems = (rx.items || []).map((it, idx) => {
          if (idx !== itemIdx) return it;
          targetName = it.name;
          wasDispensed = Boolean(it.dispensed);
          nextCancelled = !it.cancelled;
          if (wasDispensed && nextCancelled) {
            qtyRestore = Number(it.qty || 0);
          }
          return { ...it, dispensed: false, cancelled: nextCancelled };
        });
        const allDone = nextItems.length > 0 && nextItems.every((i) => i.dispensed || i.cancelled);
        return { ...rx, items: nextItems, status: allDone ? "Completed" : "Pending" };
      })
    );

    if (targetName && qtyRestore > 0) {
      setMedicines((old) =>
        old.map((m) =>
          m.name === targetName ? { ...m, stock: Number(m.stock) + qtyRestore } : m
        )
      );
    }
    if (targetName) {
      notify(nextCancelled ? `${targetName} marked unavailable` : `${targetName} restored to pending`);
    }
  };

  const dispenseAll = (rx) => {
    const itemsToDeduct = (rx.items || []).filter((i) => !i.dispensed && !i.cancelled);
    setPrescriptions((old) =>
      old.map((p) =>
        p.id === rx.id
          ? {
              ...p,
              status: "Completed",
              items: (p.items || []).map((it) =>
                it.cancelled ? it : { ...it, dispensed: true }
              )
            }
          : p
      )
    );
    setMedicines((old) =>
      old.map((m) => {
        const used = itemsToDeduct.filter((i) => i.name === m.name).reduce((s, i) => s + Number(i.qty || 0), 0);
        return used > 0 ? { ...m, stock: Math.max(0, m.stock - used) } : m;
      })
    );
    notify(`${rx.id} marked as dispensed`);
  };

  const createBillFromPrescription = (rx) => {
    const rawItems = rx.items || [];
    const activeItems = rawItems.filter((it) => !it.cancelled);
    if (rawItems.length > 0 && activeItems.length === 0) {
      notify("All medicines are cancelled. Restore at least one item to create a bill.");
      return;
    }

    const mappedItems = activeItems.map((it, idx) => {
      const med = medicines.find(
        (m) => m.name.toLowerCase() === String(it.name || "").toLowerCase()
      );
      return {
        id: `${Date.now()}-${idx}`,
        name: it.name,
        type: med?.type || it.form || it.unit || "Tablet",
        qty: Number(it.qty || 1),
        price: Number(med?.salePrice || med?.mrp || 15),
        discount: 0
      };
    });

    const subTotal = mappedItems.reduce(
      (sum, it) => sum + Number(it.price || 0) * Number(it.qty || 1),
      0
    );
    const gst = Math.round(subTotal * 0.05 * 100) / 100;
    const grandTotal = mappedItems.length > 0 ? Math.round((subTotal + gst) * 100) / 100 : Number(rx.amount || 0);

    createBill({
      rxId: rx.id,
      uhid: rx.uhid,
      patient: rx.patient,
      address: rx.address,
      phone: rx.phone,
      subTotal,
      gst,
      amount: grandTotal,
      items: mappedItems
    });
  };

  const createPurchase = (po) => {
    const firstItem = po.lineItems?.[0];
    const totalQty = (po.lineItems || []).reduce((s, it) => s + Number(it.qty || 0), 0);
    const enriched = {
      ...po,
      medicine: po.medicine || firstItem?.name || "Multiple Items",
      medicineType: po.medicineType || firstItem?.unit || "Tablet",
      batch: po.batch || firstItem?.batch || "-",
      qty: po.qty ?? (totalQty || 1),
      time:
        po.time ||
        new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
      expiry: po.expiry || firstItem?.expiry || "-"
    };
    setPurchases((old) => [enriched, ...old]);
    notify(`Purchase Order ${po.id} confirmed`);
  };

  const receivePurchaseStock = (entry, editingId = null) => {
    const qtyNum = Math.max(1, Number(entry.qty || 0));
    const unitPriceNum = Math.max(0, Number(entry.unitPrice || 0));
    const medMatch = medicines.find(
      (m) => m.name.toLowerCase() === entry.medicine.trim().toLowerCase()
    );
    const medType = entry.medicineType || medMatch?.category || "Tablet";

    if (editingId) {
      const prev = purchases.find((p) => p.id === editingId);
      const prevQty = Number(prev?.qty || 0);
      setPurchases((old) =>
        old.map((p) =>
          p.id === editingId
            ? {
                ...p,
                supplier: entry.supplier.trim(),
                medicine: entry.medicine.trim(),
                medicineType: medType,
                batch: entry.batch.trim(),
                qty: qtyNum,
                unitPrice: unitPriceNum,
                amount: Number((qtyNum * unitPriceNum).toFixed(2)),
                date: entry.date,
                time: entry.time,
                expiry: entry.expiry,
                status: p.status || "Received"
              }
            : p
        )
      );

      if (prev && prev.medicine.toLowerCase() === entry.medicine.trim().toLowerCase()) {
        const delta = qtyNum - prevQty;
        if (delta !== 0) {
          setMedicines((old) =>
            old.map((m) =>
              m.name.toLowerCase() === entry.medicine.trim().toLowerCase()
                ? {
                    ...m,
                    stock: Math.max(0, Number(m.stock) + delta),
                    batch: entry.batch.trim() || m.batch,
                    expiry: entry.expiryIso || m.expiry,
                    purchase: unitPriceNum || m.purchase
                  }
                : m
            )
          );
        }
      }
      notify(`Purchase order ${entry.medicine.trim()} updated`);
      return;
    }

    const newOrder = {
      id: `PO-${1050 + purchases.length}`,
      supplier: entry.supplier.trim(),
      medicine: entry.medicine.trim(),
      medicineType: medType,
      batch: entry.batch.trim(),
      qty: qtyNum,
      unitPrice: unitPriceNum,
      amount: Number((qtyNum * unitPriceNum).toFixed(2)),
      date: entry.date,
      time: entry.time,
      expiry: entry.expiry,
      status: "Received"
    };
    setPurchases((old) => [newOrder, ...old]);

    if (medMatch) {
      setMedicines((old) =>
        old.map((m) =>
          m.id === medMatch.id
            ? {
                ...m,
                stock: Number(m.stock) + qtyNum,
                batch: entry.batch.trim() || m.batch,
                expiry: entry.expiryIso || m.expiry,
                purchase: unitPriceNum > 0 ? unitPriceNum : m.purchase
              }
            : m
        )
      );
    } else {
      const nextMed = {
        id: Date.now(),
        name: entry.medicine.trim(),
        generic: entry.medicine.trim(),
        category: medType,
        batch: entry.batch.trim() || "NEW-01",
        expiry: entry.expiryIso || "2027-05-06",
        stock: qtyNum,
        min: 20,
        purchase: unitPriceNum || 10,
        mrp: Number(((unitPriceNum || 10) * 1.25).toFixed(2)),
        salePrice: Number(((unitPriceNum || 10) * 1.2).toFixed(2)),
        rack: "R-1"
      };
      setMedicines((old) => [nextMed, ...old]);
    }
    notify(`Received ${qtyNum} units of ${entry.medicine.trim()}`);
  };

  const deletePurchase = (id) => {
    setPurchases((old) => old.filter((p) => p.id !== id));
    notify("Purchase entry removed");
  };

  const clearAllPurchases = () => {
    setPurchases([]);
    notify("All purchase items cleared");
  };

  const togglePurchaseStatus = (id) => {
    setPurchases((old) =>
      old.map((p) =>
        p.id === id ? { ...p, status: p.status === "Received" ? "Pending" : "Received" } : p
      )
    );
    notify("Purchase status updated");
  };

  const markBillPaid = (billId, method, refNo) => {
    setBills((old) =>
      old.map((b) =>
        b.id === billId
          ? {
              ...b,
              status: "Paid",
              paymentMethod: method,
              paymentRef: refNo,
              paidAt: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
            }
          : b
      )
    );
    setSelected((prev) =>
      prev && prev.id === billId
        ? {
            ...prev,
            status: "Paid",
            paymentMethod: method,
            paymentRef: refNo
          }
        : prev
    );
    notify(`Payment completed via ${method}`);
  };

  const createBill = (data) => {
    const bill = {
      id: `INV-${1001 + bills.length}`,
      rxId: data?.rxId,
      uhid: data?.uhid,
      patient: data?.patient || "Walk-in Customer",
      address: data?.address,
      phone: data?.phone,
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      subTotal: data?.subTotal,
      gst: data?.gst,
      total: Number(data?.amount || 0),
      status: "Paid",
      items: data?.items || []
    };
    setBills((old) => [bill, ...old]);
    openModal("billDetail", bill);
    notify("Bill generated successfully");
  };

  return (
    <PharmacyContext.Provider
      value={{
        medicines,
        prescriptions,
        purchases,
        bills,
        lowStock,
        expiring,
        sales,
        modal,
        setModal,
        selected,
        openModal,
        period,
        setPeriod,
        notice,
        notify,
        saveMedicine,
        deleteMedicine,
        updateStock,
        savePrescription,
        dispenseItem,
        cancelItem,
        dispenseAll,
        createPurchase,
        receivePurchaseStock,
        deletePurchase,
        clearAllPurchases,
        togglePurchaseStatus,
        createBill,
        markBillPaid,
        billDraft,
        setBillDraft,
        createBillFromPrescription
      }}
    >
      {children}
    </PharmacyContext.Provider>
  );
}

export function usePharmacy() {
  const ctx = useContext(PharmacyContext);
  if (!ctx) throw new Error("usePharmacy must be used inside PharmacyProvider");
  return ctx;
}
