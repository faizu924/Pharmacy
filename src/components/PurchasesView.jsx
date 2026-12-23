import React, { useMemo, useRef, useState } from "react";
import { Activity, ArrowLeft, ArrowRight, Calendar, Pencil, Plus, Search, ShoppingBag, Trash2, X } from "lucide-react";
import OpInventoryHub from "./OpInventoryHub";
import IpPharmacyHub from "./IpPharmacyHub";
import { IpPurchaseOrderView } from "./inventory/IpModules";
import PosView from "./PosView";
import { money } from "../data/mockData";

const SUPPLIERS = {
  "Med plus Distributor": { contact: "Raghavendra Rao", phone: "+91 98400 22334", email: "dispatch@medplusdist.in", address: "12 Anna Salai, Chennai", gstin: "33AAACM5566K1Z2" },
  "Apollo Distributor": { contact: "Meenakshi Iyer", phone: "+91 98400 33445", email: "orders@apollodist.in", address: "74 Greams Road, Chennai", gstin: "33AAACA7788M1Z9" },
  "Thulasi Distributor": { contact: "Karthik Subramanian", phone: "+91 98400 55667", email: "supply@thulasipharm.in", address: "19 T. Nagar, Chennai", gstin: "33AAACT9900P1Z4" },
  "Net Meds Distributor": { contact: "Priya Krishnan", phone: "+91 98400 66778", email: "b2b@netmedsdist.in", address: "310 Velachery Main Rd, Chennai", gstin: "33AAACN1122R1Z6" },
  "Medico Labs": { contact: "Suresh Nair", phone: "+91 98400 11220", email: "orders@medicolabs.in", address: "Plot 14, Guindy Industrial Estate, Chennai", gstin: "33AAACM1234F1Z5" },
  "Apex Pharma": { contact: "Anita Rao", phone: "+91 98400 44556", email: "supply@apexpharma.in", address: "88 Ambattur Road, Chennai", gstin: "33AABCA5678L1Z2" },
  "HealthPlus": { contact: "Vikram Menon", phone: "+91 98400 77889", email: "billing@healthplus.in", address: "21 Mount Road, Chennai", gstin: "33AAACH9012M1Z8" },
  "CureWell": { contact: "Deepak Kumar", phone: "+91 98401 99887", email: "sales@curewell.in", address: "45 OMR Road, Chennai", gstin: "33AAACC3344P1Z1" }
};

function formatDateSlash(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatDatePretty(iso) {
  if (!iso) return "";
  const dt = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function isoToSlash(iso) {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return iso;
}

function openDatePicker(e) {
  const input = e.currentTarget.querySelector('input[type="date"]');
  if (!input) return;
  input.focus();
  try {
    input.showPicker?.();
  } catch {
    // Fallback handled by native indicator click/focus
  }
}

function toIsoDate(str) {
  if (!str) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parts = str.split("/");
  if (parts.length === 3) {
    const [dd, mm, yyyy] = parts;
    if (yyyy.length === 4) return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
  }
  return "";
}

const EMPTY_QUICK_FORM = {
  supplier: "",
  medicine: "",
  medicineType: "Tablet",
  batch: "",
  qty: "",
  unitPrice: "",
  expiry: "",
  dateTime: ""
};

export default function PurchasesView({
  purchases = [],
  medicines = [],
  bills = [],
  isCreating = false,
  onSetCreating,
  onCreatePurchase,
  onReceiveStock,
  onDeletePurchase,
  onClearAll,
  onUpdateStock,
  onCreateBill,
  onNotify
}) {
  const [localCreating, setLocalCreating] = useState(false);
  const creating = onSetCreating ? isCreating : localCreating;
  const setCreating = onSetCreating || setLocalCreating;
  const [pharmacyType, setPharmacyType] = useState("OP Pharmacy");
  const [opExpanded, setOpExpanded] = useState(false);
  const [ipExpanded, setIpExpanded] = useState(false);
  const [opSubTab, setOpSubTab] = useState("Purchase");
  const [ipSubTab, setIpSubTab] = useState("Purchase");
  const [subTabNavKey, setSubTabNavKey] = useState(0);

  // Quick Receive Stock form (left card on /purchases)
  const [quickForm, setQuickForm] = useState(EMPTY_QUICK_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showDistributorsModal, setShowDistributorsModal] = useState(false);
  const [distributorSearch, setDistributorSearch] = useState("");
  const [selectedDistributor, setSelectedDistributor] = useState(null);
  const datePickerRef = useRef(null);
  const expiryPickerRef = useRef(null);

  const distributorsList = useMemo(() => {
    const map = new Map();
    purchases.forEach((p) => {
      const rawName = String(p.supplier || "").trim();
      if (!rawName) return;
      const key = rawName.toLowerCase();
      const supInfo = SUPPLIERS[rawName] || Object.entries(SUPPLIERS).find(([k]) => k.toLowerCase() === key)?.[1] || {};
      const qty = Number(p.qty || 0);
      const amount = p.total != null ? Number(p.total) : qty * Number(p.unitPrice || 0);

      if (!map.has(key)) {
        map.set(key, {
          name: rawName,
          id: p.supplierId || supInfo.gstin || "—",
          phone: supInfo.phone || "—",
          totalOrders: 0,
          totalQty: 0,
          totalAmount: 0,
          lastDate: p.date || "—",
          orders: []
        });
      }
      const entry = map.get(key);
      entry.totalOrders += 1;
      entry.totalQty += qty;
      entry.totalAmount += amount;
      entry.orders.push(p);
      if (p.date) entry.lastDate = p.date;
    });
    return Array.from(map.values());
  }, [purchases]);

  const filteredDistributors = useMemo(() => {
    const q = distributorSearch.trim().toLowerCase();
    if (!q) return distributorsList;
    return distributorsList.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        String(d.id).toLowerCase().includes(q) ||
        String(d.phone).toLowerCase().includes(q)
    );
  }, [distributorsList, distributorSearch]);

  const totalQty = useMemo(
    () => purchases.reduce((sum, p) => sum + Number(p.qty || 0), 0),
    [purchases]
  );

  const handleQuickMedicineChange = (val) => {
    const match = medicines.find((m) => m.name.toLowerCase() === val.trim().toLowerCase());
    setQuickForm((f) => ({
      ...f,
      medicine: val,
      medicineType: match?.category || f.medicineType || "Tablet",
      batch: match?.batch || f.batch,
      unitPrice: match?.purchase ? String(match.purchase) : f.unitPrice,
      expiry:
        match?.expiry && !f.expiry
          ? match.expiry.split("-").reverse().join("/")
          : f.expiry
    }));
  };

  const handleDateTimePick = (isoVal) => {
    if (!isoVal) return;
    const dt = new Date(isoVal);
    if (Number.isNaN(dt.getTime())) return;
    setQuickForm((f) => ({
      ...f,
      dateTime: `${formatDateSlash(dt)}  ${formatTime12h(dt)}`
    }));
  };

  const handleExpiryPick = (isoDate) => {
    if (!isoDate) return;
    const [yyyy, mm, dd] = isoDate.split("-");
    if (yyyy && mm && dd) {
      setQuickForm((f) => ({ ...f, expiry: `${dd}/${mm}/${yyyy}` }));
    }
  };

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!quickForm.supplier.trim() || !quickForm.medicine.trim() || !quickForm.qty) {
      onNotify?.("Please enter Supplier, Medicine, and Quantity");
      return;
    }

    const now = new Date();
    const rawDt = quickForm.dateTime.trim();
    let dateStr = formatDateSlash(now);
    let timeStr = formatTime12h(now);
    if (rawDt) {
      const match = rawDt.match(/^(\d{2}\/\d{2}\/\d{4})\s*(.*)$/);
      if (match) {
        dateStr = match[1];
        timeStr = match[2].trim() || timeStr;
      } else {
        dateStr = rawDt;
      }
    }

    const expiryDisplay =
      quickForm.expiry.trim() ||
      formatDateSlash(new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()));
    onReceiveStock?.(
      {
        supplier: quickForm.supplier,
        medicine: quickForm.medicine,
        medicineType: quickForm.medicineType || "Tablet",
        batch: quickForm.batch || "BATCH-01",
        qty: Number(quickForm.qty),
        unitPrice: Number(quickForm.unitPrice || 0),
        expiry: expiryDisplay,
        expiryIso: toIsoDate(expiryDisplay),
        date: dateStr,
        time: timeStr
      },
      editingId
    );
    setQuickForm(EMPTY_QUICK_FORM);
    setEditingId(null);
  };

  const startEditRow = (po) => {
    setEditingId(po.id);
    setQuickForm({
      supplier: po.supplier || "",
      medicine: po.medicine || "",
      medicineType: po.medicineType || "Tablet",
      batch: po.batch || "",
      qty: String(po.qty || ""),
      unitPrice: po.unitPrice ? String(po.unitPrice) : "",
      expiry: po.expiry || "",
      dateTime: `${po.date || ""}${po.time ? `  ${po.time}` : ""}`.trim()
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setQuickForm(EMPTY_QUICK_FORM);
  };
function formatTime12h(d = new Date()) {
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

  const [poForm, setPoForm] = useState({
    supplier: "",
    contactPerson: "",
    phone: "",
    email: "",
    address: "",
    gstin: "",
    poNumber: `PO-2026-05-${String(purchases.length + 1).padStart(4, "0")}`,
    orderDate: new Date().toISOString().slice(0, 10),
    deliveryDate: "",
    paymentTerms: "",
    reference: "",
    notes: ""
  });

  const [poItems, setPoItems] = useState([
    { name: "", batch: "", expiry: "", price: "", qty: "", unit: "", tax: "" },
    { name: "", batch: "", expiry: "", price: "", qty: "", unit: "", tax: "" }
  ]);

  const setField = (k, v) => setPoForm((f) => ({ ...f, [k]: v }));

  const handleSelectSupplier = (supName) => {
    const info = SUPPLIERS[supName];
    setPoForm((f) => ({
      ...f,
      supplier: supName,
      contactPerson: info?.contact || "",
      phone: info?.phone || "",
      email: info?.email || "",
      address: info?.address || "",
      gstin: info?.gstin || ""
    }));
  };

  const updateRow = (idx, key, val) => {
    setPoItems((old) =>
      old.map((row, i) => {
        if (i !== idx) return row;
        if (key === "name") {
          const med = medicines.find((m) => m.name.toLowerCase() === val.trim().toLowerCase());
          return {
            ...row,
            name: val,
            batch: med?.batch || row.batch,
            expiry: med?.expiry || row.expiry,
            price: med?.purchase ? String(med.purchase) : row.price,
            unit: med?.category || row.unit
          };
        }
        return { ...row, [key]: val };
      })
    );
  };

  const removePoRow = (idx) => {
    setPoItems((old) => {
      if (old.length <= 1) {
        return [{ name: "", batch: "", expiry: "", price: "", qty: "", unit: "", tax: "" }];
      }
      return old.filter((_, i) => i !== idx);
    });
  };

  const totals = useMemo(() => {
    let sub = 0;
    let tax = 0;
    poItems.forEach((it) => {
      const lineSub = Number(it.price || 0) * Number(it.qty || 0);
      const lineTax = lineSub * (Number(it.tax || 0) / 100);
      sub += lineSub;
      tax += lineTax;
    });
    return { sub, tax, grand: sub + tax };
  }, [poItems]);

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    if (!poForm.supplier) {
      onNotify?.("Please select a supplier");
      return;
    }
    const validItems = poItems.filter(
      (it) => it.name.trim() && Number(it.qty) > 0 && Number(it.price) >= 0
    );
    if (validItems.length === 0) {
      onNotify?.("Please add at least one medicine with quantity");
      return;
    }

    const first = validItems[0];
    const sumQty = validItems.reduce((s, it) => s + Number(it.qty || 0), 0);
    onCreatePurchase?.({
      id: poForm.poNumber,
      pharmacyType,
      supplier: poForm.supplier,
      medicine:
        validItems.length > 1
          ? `${first.name} (+${validItems.length - 1} more)`
          : first.name,
      medicineType: first.unit || "Tablet",
      batch: first.batch || "-",
      qty: sumQty,
      date: isoToSlash(poForm.orderDate) || formatDateSlash(new Date()),
      time: formatTime12h(new Date()),
      expiry: isoToSlash(first.expiry) || "-",
      items: validItems.length,
      total: Number(totals.grand.toFixed(2)),
      amount: Number(totals.grand.toFixed(2)),
      paymentTerms: poForm.paymentTerms,
      deliveryDate: poForm.deliveryDate,
      reference: poForm.reference,
      notes: poForm.notes,
      status: "Pending",
      lineItems: validItems
    });
    setCreating(false);
  };

  const addMedicineToPoFromInventory = (med) => {
    setPoItems((old) => {
      const emptyIdx = old.findIndex((r) => !r.name.trim());
      const nextRow = {
        name: med.name,
        batch: med.batch || "",
        expiry: med.expiry || "",
        price: String(med.purchase || ""),
        qty: "20",
        unit: med.category || "Tablet",
        tax: "5"
      };
      if (emptyIdx >= 0) {
        return old.map((r, i) => (i === emptyIdx ? nextRow : r));
      }
      return [...old, nextRow];
    });
    setOpSubTab("Purchase");
    setIpSubTab("Purchase");
    onNotify?.(`${med.name} added to Purchase Order items`);
  };

  if (creating) {
    const showOpTabs = pharmacyType === "OP Pharmacy" && opExpanded;
    const showIpTabs = pharmacyType === "IP Pharmacy" && ipExpanded;
    const activeTab = pharmacyType === "OP Pharmacy" ? opSubTab : ipSubTab;
    return (
      <div className="subpage po-create-page">
        <button type="button" className="po-back-text-btn" onClick={() => setCreating(false)}>
          <ArrowLeft size={14} /> Back to Purchases
        </button>

        <div className="po-tab-bar-wrap">
          {pharmacyType === "OP Pharmacy" ? (
            <>
              <div className={`po-op-strip ${showOpTabs ? "expanded" : ""}`}>
                <button
                  type="button"
                  className="po-pharmacy-btn op active"
                  onClick={() => setOpExpanded((prev) => !prev)}
                >
                  OP Pharmacy
                </button>

                {showOpTabs && (
                  <div className="po-op-subtabs">
                    {["Purchase", "Inventory", "POS"].map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        className={`po-subtab-btn ${opSubTab === tab ? "active" : ""}`}
                        onClick={() => {
                          setOpSubTab(tab);
                          setSubTabNavKey((n) => n + 1);
                        }}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="po-pharmacy-btn ip"
                onClick={() => {
                  setPharmacyType("IP Pharmacy");
                  setIpExpanded(true);
                  setIpSubTab("Purchase");
                }}
              >
                IP Pharmacy
              </button>
            </>
          ) : (
            <div className={`po-ip-strip ${showIpTabs ? "expanded" : ""}`}>
              <button
                type="button"
                className="po-pharmacy-btn op-left-joined"
                onClick={() => {
                  setPharmacyType("OP Pharmacy");
                  setOpExpanded(true);
                  setOpSubTab("Purchase");
                }}
              >
                OP Pharmacy
              </button>

              <button
                type="button"
                className="po-pharmacy-btn ip-mid active"
                onClick={() => setIpExpanded((prev) => !prev)}
              >
                IP Pharmacy
              </button>

              {showIpTabs && (
                <div className="po-op-subtabs">
                  {["Purchase", "Inventory", "Department", "Item Search"].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`po-subtab-btn ${ipSubTab === tab ? "active" : ""}`}
                      onClick={() => {
                        setIpSubTab(tab);
                        setSubTabNavKey((n) => n + 1);
                      }}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {pharmacyType === "OP Pharmacy" && activeTab === "Inventory" ? (
          <OpInventoryHub
            key={`op-inv-${subTabNavKey}`}
            medicines={medicines}
            purchases={purchases}
            bills={bills}
            onUpdateStock={onUpdateStock}
            onAddToPurchaseOrder={addMedicineToPoFromInventory}
            onNotify={onNotify}
          />
        ) : activeTab === "Inventory" ? (
          <IpPharmacyHub
            key={`ip-inv-${subTabNavKey}`}
            mode="inventory"
            medicines={medicines}
            onUpdateStock={onUpdateStock}
            onAddToPurchaseOrder={addMedicineToPoFromInventory}
            onNotify={onNotify}
          />
        ) : pharmacyType === "OP Pharmacy" && activeTab === "POS" ? (
          <PosView
            medicines={medicines}
            bills={bills}
            onUpdateStock={onUpdateStock}
            onCreateBill={onCreateBill}
            onNotify={onNotify}
          />
        ) : pharmacyType === "IP Pharmacy" && activeTab === "Department" ? (
          <IpPharmacyHub
            key={`ip-dept-${subTabNavKey}`}
            mode="department"
            medicines={medicines}
            onUpdateStock={onUpdateStock}
            onAddToPurchaseOrder={addMedicineToPoFromInventory}
            onNotify={onNotify}
          />
        ) : pharmacyType === "IP Pharmacy" && activeTab === "Item Search" ? (
          <IpPharmacyHub
            key={`ip-search-${subTabNavKey}`}
            mode="item-search"
            medicines={medicines}
            onUpdateStock={onUpdateStock}
            onAddToPurchaseOrder={addMedicineToPoFromInventory}
            onNotify={onNotify}
          />
        ) : pharmacyType === "IP Pharmacy" ? (
          <IpPurchaseOrderView
            medicines={medicines}
            purchasesCount={purchases.length}
            onSaveOrder={(po) => {
              onCreatePurchase?.(po);
              setCreating(false);
            }}
            onCancel={() => setCreating(false)}
            onNotify={onNotify}
          />
        ) : (
          <form onSubmit={handleConfirmOrder}>
            <div className="po-title-block">
              <h2>Create Purchase Order</h2>
              <p className="muted">
                Add a new {pharmacyType === "IP Pharmacy" ? "IP Pharmacy " : ""}purchase order for medicines and medical supplies.
              </p>
            </div>

        <section className="panel glossy-card po-section">
          <h3 className="po-section-title">1. Supplier Information</h3>
          <div className="po-grid-4">
            <label>
              <span>Supplier <em>*</em></span>
              <select
                value={poForm.supplier}
                onChange={(e) => handleSelectSupplier(e.target.value)}
                required
              >
                <option value="">Select Supplier</option>
                {Object.keys(SUPPLIERS).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Contact Person</span>
              <input
                value={poForm.contactPerson}
                onChange={(e) => setField("contactPerson", e.target.value)}
                placeholder="Enter contact person"
              />
            </label>
            <label>
              <span>Phone Number</span>
              <input
                value={poForm.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="Enter phone number"
              />
            </label>
            <label>
              <span>Email</span>
              <input
                type="email"
                value={poForm.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="Enter email address"
              />
            </label>
          </div>
          <div className="po-grid-2">
            <label>
              <span>Address</span>
              <input
                value={poForm.address}
                onChange={(e) => setField("address", e.target.value)}
                placeholder="Enter supplier address"
              />
            </label>
            <label>
              <span>GSTIN (Optional)</span>
              <input
                value={poForm.gstin}
                onChange={(e) => setField("gstin", e.target.value)}
                placeholder="Enter GSTIN"
              />
            </label>
          </div>
        </section>

        <section className="panel glossy-card po-section">
          <h3 className="po-section-title">2. Order Information</h3>
          <div className="po-grid-4">
            <label>
              <span>PO Number <em>*</em></span>
              <input
                value={poForm.poNumber}
                onChange={(e) => setField("poNumber", e.target.value)}
                required
              />
            </label>
            <div className="po-field-group">
              <span className="po-field-label">Order Date <em>*</em></span>
              <div className="po-date-display" onClick={openDatePicker}>
                <Calendar size={14} className="po-date-ico" />
                <span className={poForm.orderDate ? "val" : "ph"}>
                  {poForm.orderDate ? formatDatePretty(poForm.orderDate) : "Select date"}
                </span>
                <input
                  type="date"
                  className="po-date-overlay"
                  value={poForm.orderDate}
                  onChange={(e) => setField("orderDate", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="po-field-group">
              <span className="po-field-label">Expected Delivery Date <em>*</em></span>
              <div className="po-date-display" onClick={openDatePicker}>
                <Calendar size={14} className="po-date-ico" />
                <span className={poForm.deliveryDate ? "val" : "ph"}>
                  {poForm.deliveryDate ? formatDatePretty(poForm.deliveryDate) : "Select date"}
                </span>
                <input
                  type="date"
                  className="po-date-overlay"
                  value={poForm.deliveryDate}
                  onChange={(e) => setField("deliveryDate", e.target.value)}
                  required
                />
              </div>
            </div>
            <label>
              <span>Payment Terms</span>
              <select
                value={poForm.paymentTerms}
                onChange={(e) => setField("paymentTerms", e.target.value)}
              >
                <option value="">Select Payment Terms</option>
                <option>Net 15</option>
                <option>Net 30</option>
                <option>On Delivery</option>
                <option>Advance</option>
              </select>
            </label>
          </div>
          <div className="po-grid-2">
            <label>
              <span>Reference (Optional)</span>
              <input
                value={poForm.reference}
                onChange={(e) => setField("reference", e.target.value)}
                placeholder="Enter reference (e.g. Quotation No.)"
              />
            </label>
            <label>
              <span>Notes (Optional)</span>
              <input
                value={poForm.notes}
                onChange={(e) => setField("notes", e.target.value)}
                placeholder="Enter any additional notes."
              />
            </label>
          </div>
        </section>

        <section className="panel glossy-card po-section">
          <h3 className="po-section-title">3. Add Items</h3>
          <div className="table-wrap po-items-box">
            <table className="po-items-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Medicine / Item <em>*</em></th>
                  <th>Batch No.</th>
                  <th>Expiry Date</th>
                  <th>Unit Price (₹) <em>*</em></th>
                  <th>Quantity <em>*</em></th>
                  <th>Unit</th>
                  <th>Tax %</th>
                  <th>Total (₹)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {poItems.map((row, idx) => {
                  const lineTotal =
                    Number(row.price || 0) *
                    Number(row.qty || 0) *
                    (1 + Number(row.tax || 0) / 100);
                  return (
                    <tr key={idx}>
                      <td><b>{idx + 1}</b></td>
                      <td>
                        <div className="input-with-icon po-med-search-wrap">
                          <input
                            list="po-med-options"
                            className="tbl-input po-med-input"
                            value={row.name}
                            onChange={(e) => updateRow(idx, "name", e.target.value)}
                            placeholder="Search Medicine / Item"
                          />
                          <Search size={13} />
                        </div>
                      </td>
                      <td>
                        <input
                          className="tbl-input sm"
                          value={row.batch}
                          onChange={(e) => updateRow(idx, "batch", e.target.value)}
                          placeholder="Enter batch no."
                        />
                      </td>
                      <td>
                        <div className="po-tbl-date-display" onClick={openDatePicker}>
                          <span className={row.expiry ? "val" : "ph"}>
                            {row.expiry ? isoToSlash(row.expiry) : "Select date"}
                          </span>
                          <Calendar size={13} className="po-tbl-cal-ico" />
                          <input
                            type="date"
                            className="po-date-overlay"
                            value={row.expiry}
                            onChange={(e) => updateRow(idx, "expiry", e.target.value)}
                          />
                        </div>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className="tbl-input sm"
                          value={row.price}
                          onChange={(e) => updateRow(idx, "price", e.target.value)}
                          placeholder="Enter Price"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          className="tbl-input sm"
                          value={row.qty}
                          onChange={(e) => updateRow(idx, "qty", e.target.value)}
                          placeholder="Enter Qty"
                        />
                      </td>
                      <td>
                        <select
                          className="tbl-input unit-sel"
                          value={row.unit}
                          onChange={(e) => updateRow(idx, "unit", e.target.value)}
                        >
                          <option value="">Select</option>
                          <option>Strip</option>
                          <option>Box</option>
                          <option>Bottle</option>
                          <option>Tablet</option>
                          <option>Syrup</option>
                          <option>Unit</option>
                        </select>
                      </td>
                      <td>
                        <select
                          className="tbl-input tax-sel"
                          value={row.tax}
                          onChange={(e) => updateRow(idx, "tax", e.target.value)}
                        >
                          <option value="">Select %</option>
                          <option value={0}>0%</option>
                          <option value={5}>5%</option>
                          <option value={12}>12%</option>
                          <option value={18}>18%</option>
                        </select>
                      </td>
                      <td>
                        <div className="po-line-total-pill">{lineTotal.toFixed(2)}</div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-btn red-action po-row-del"
                          title="Remove item"
                          onClick={() => removePoRow(idx)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <datalist id="po-med-options">
              {medicines.map((m) => (
                <option key={m.id} value={m.name} />
              ))}
            </datalist>
          </div>
          <button
            type="button"
            className="btn blue-soft-btn po-add-more-btn"
            onClick={() =>
              setPoItems((old) => [
                ...old,
                { name: "", batch: "", expiry: "", price: "", qty: "", unit: "", tax: "" }
              ])
            }
          >
            <Plus size={14} /> Add More Items
          </button>
        </section>

        <div className="po-footer">
          <button type="button" className="btn light po-cancel-btn" onClick={() => setCreating(false)}>
            Cancel
          </button>
          <div className="panel glossy-card po-summary-card">
            <div className="po-summary-rows">
              <div><span>Subtotal (Before Tax)</span><b>₹ {totals.sub.toFixed(2)}</b></div>
              <div><span>Total Tax</span><b>₹ {totals.tax.toFixed(2)}</b></div>
              <div className="grand"><span>Grand Total</span><b>₹ {totals.grand.toFixed(2)}</b></div>
            </div>
            <div className="po-summary-divider" />
            <button type="submit" className="btn green-solid confirm-order-btn">
              Confirm Order
            </button>
          </div>
        </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="purchases-split">
      {/* Left: New Purchase Order Form Card */}
      <section className="panel glossy-card po-quick-card">
        <div className="po-quick-head">
          <h3>{editingId ? "Edit Purchase Order" : "New Purchase Order"}</h3>
        </div>

        <form className="po-mini-form" onSubmit={handleQuickSubmit}>
          <label>
            <span>Supplier</span>
            <input
              list="po-supplier-options"
              className="po-soft-input"
              value={quickForm.supplier}
              onChange={(e) => setQuickForm((f) => ({ ...f, supplier: e.target.value }))}
              placeholder="Medicine distributor"
            />
          </label>
          <datalist id="po-supplier-options">
            {Object.keys(SUPPLIERS).map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>

          <label>
            <span>Medicine</span>
            <input
              list="po-quick-med-options"
              className="po-soft-input"
              value={quickForm.medicine}
              onChange={(e) => handleQuickMedicineChange(e.target.value)}
              placeholder="Medicine Name"
            />
          </label>
          <datalist id="po-quick-med-options">
            {medicines.map((m) => (
              <option key={m.id} value={m.name} />
            ))}
          </datalist>

          <div className="po-mini-row2">
            <label>
              <span>Batch</span>
              <input
                className="po-soft-input"
                value={quickForm.batch}
                onChange={(e) => setQuickForm((f) => ({ ...f, batch: e.target.value }))}
                placeholder="Batch Number"
              />
            </label>
            <label>
              <span>Quantity</span>
              <input
                type="number"
                min="1"
                className="po-soft-input"
                value={quickForm.qty}
                onChange={(e) => setQuickForm((f) => ({ ...f, qty: e.target.value }))}
                placeholder="Enter Quantity"
              />
            </label>
          </div>

          <div className="po-mini-row2">
            <label>
              <span>Unit Price (₹)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                className="po-soft-input"
                value={quickForm.unitPrice}
                onChange={(e) => setQuickForm((f) => ({ ...f, unitPrice: e.target.value }))}
                placeholder="Enter Price"
              />
            </label>
            <label>
              <span>Expiry</span>
              <div className="po-soft-icon-wrap">
                <input
                  className="po-soft-input"
                  value={quickForm.expiry}
                  onChange={(e) => setQuickForm((f) => ({ ...f, expiry: e.target.value }))}
                  placeholder="06/05/2027"
                />
                <input
                  ref={expiryPickerRef}
                  type="date"
                  className="po-hidden-picker"
                  onChange={(e) => handleExpiryPick(e.target.value)}
                  tabIndex={-1}
                />
                <button
                  type="button"
                  className="po-picker-trigger"
                  title="Pick expiry date"
                  onClick={() => expiryPickerRef.current?.showPicker?.() || expiryPickerRef.current?.focus()}
                >
                  <Calendar size={14} />
                </button>
              </div>
            </label>
          </div>

          <label>
            <span>Date and Time</span>
            <div className="po-soft-icon-wrap">
              <input
                className="po-soft-input"
                value={quickForm.dateTime}
                onChange={(e) => setQuickForm((f) => ({ ...f, dateTime: e.target.value }))}
                placeholder="06/05/2026  10:00 AM"
              />
              <input
                ref={datePickerRef}
                type="datetime-local"
                className="po-hidden-picker"
                onChange={(e) => handleDateTimePick(e.target.value)}
                tabIndex={-1}
              />
              <button
                type="button"
                className="po-picker-trigger"
                title="Pick date and time"
                onClick={() => datePickerRef.current?.showPicker?.() || datePickerRef.current?.focus()}
              >
                <Calendar size={15} />
              </button>
            </div>
          </label>

          <div className="po-quick-submit-row">
            <button type="submit" className="btn green-solid receive-stock-btn">
              <Activity size={16} />
              <span>{editingId ? "Update Stock Order" : "Receive Stock"}</span>
            </button>
            {editingId && (
              <button type="button" className="btn light" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Right: Recent Purchase Order Card + Footer */}
      <div className="po-recent-col">
        <section className="panel glossy-card po-recent-card">
          <div className="po-recent-head">
            <div className="po-recent-head-left">
              <span className="po-bag-icon">
                <ShoppingBag size={18} />
              </span>
              <div>
                <h3>Recent Purchase Order</h3>
                <p className="muted">Manage suppliers and incoming stocks</p>
              </div>
            </div>
            <button
              type="button"
              className="po-view-all-btn"
              onClick={() => {
                setSelectedDistributor(null);
                setDistributorSearch("");
                setShowDistributorsModal(true);
              }}
            >
              View All <ArrowRight size={13} />
            </button>
          </div>

          <div className="table-wrap">
            <table className="po-recent-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Supplier</th>
                  <th>Medicine</th>
                  <th>Batch</th>
                  <th>QTY</th>
                  <th>Date &amp; Time</th>
                  <th>Expiry</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {purchases.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="po-empty-row">
                      No purchase orders recorded yet. Add incoming stock on the left.
                    </td>
                  </tr>
                ) : (
                  purchases.map((p, idx) => (
                    <tr key={p.id}>
                      <td><b>{idx + 1}</b></td>
                      <td><b className="po-supplier-cell">{p.supplier}</b></td>
                      <td>
                        <div className="po-med-cell">
                          <span className="medicine-name">{p.medicine || "Medicine"}</span>
                          <small className="med-form-sub">{p.medicineType || "Tablet"}</small>
                        </div>
                      </td>
                      <td>
                        <span className="po-batch-cell">{p.batch || "-"}</span>
                      </td>
                      <td>
                        <span className="qty-chip">{p.qty ?? 1}</span>
                      </td>
                      <td>
                        <div className="po-dt-cell">
                          <b>{p.date}</b>
                          <small>{p.time || "10:00 AM"}</small>
                        </div>
                      </td>
                      <td><b className="po-expiry-cell">{p.expiry || "-"}</b></td>
                      <td>
                        <div className="actions">
                          <button
                            type="button"
                            className="icon-btn amber-action"
                            title="Edit purchase"
                            onClick={() => startEditRow(p)}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn red-action"
                            title="Delete purchase"
                            onClick={() => {
                              if (editingId === p.id) cancelEdit();
                              onDeletePurchase?.(p.id);
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="purchases-footer-bar">
          <button
            type="button"
            className="btn light clear-items-btn"
            disabled={purchases.length === 0}
            onClick={() => {
              cancelEdit();
              onClearAll?.();
            }}
          >
            <Trash2 size={14} /> Clear All Items
          </button>

          <div className="purchases-footer-stats">
            <span>{purchases.length} {purchases.length === 1 ? "item" : "items"}</span>
            <strong>Total Quantity : {totalQty}</strong>
          </div>
        </div>
      </div>

      {showDistributorsModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setShowDistributorsModal(false)}
        >
          <div className="modal po-dist-modal">
            <div className="modal-head">
              <div className="po-dist-modal-title">
                {selectedDistributor ? (
                  <>
                    <button
                      type="button"
                      className="po-dist-back-btn"
                      onClick={() => setSelectedDistributor(null)}
                    >
                      <ArrowLeft size={14} /> Back
                    </button>
                    <h3>{selectedDistributor.name}</h3>
                  </>
                ) : (
                  <>
                    <h3>All Distributors</h3>
                    <span className="po-dist-count-badge">{distributorsList.length}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowDistributorsModal(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              {selectedDistributor ? (
                <>
                  <div className="po-dist-summary-bar">
                    <div>
                      <small>Distributor ID</small>
                      <strong>{selectedDistributor.id}</strong>
                    </div>
                    <div>
                      <small>Contact</small>
                      <strong>{selectedDistributor.phone}</strong>
                    </div>
                    <div>
                      <small>Total Orders</small>
                      <strong>{selectedDistributor.totalOrders}</strong>
                    </div>
                    <div>
                      <small>Total Qty</small>
                      <strong>{selectedDistributor.totalQty.toLocaleString("en-IN")}</strong>
                    </div>
                    <div>
                      <small>Total Amount</small>
                      <strong>{money(selectedDistributor.totalAmount)}</strong>
                    </div>
                  </div>

                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Medicine</th>
                          <th>Batch</th>
                          <th>Qty</th>
                          <th>Unit Price</th>
                          <th>Date &amp; Time</th>
                          <th>Expiry</th>
                          <th>Total Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedDistributor.orders.map((o) => {
                          const amt = o.total != null ? Number(o.total) : Number(o.qty || 0) * Number(o.unitPrice || 0);
                          return (
                            <tr key={o.id}>
                              <td><b>{o.medicine}</b></td>
                              <td>{o.batch || "—"}</td>
                              <td>{o.qty}</td>
                              <td>{o.unitPrice != null ? money(o.unitPrice) : "—"}</td>
                              <td>{o.date} · {o.time || "10:00 AM"}</td>
                              <td>{o.expiry || "—"}</td>
                              <td><b>{money(amt)}</b></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <>
                  <div className="po-dist-search-wrap">
                    <Search size={14} />
                    <input
                      type="text"
                      placeholder="Search distributors by name, ID, or phone..."
                      value={distributorSearch}
                      onChange={(e) => setDistributorSearch(e.target.value)}
                    />
                  </div>

                  {filteredDistributors.length === 0 ? (
                    <div className="empty">No distributors found.</div>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Distributor</th>
                            <th>ID</th>
                            <th>Contact</th>
                            <th>Orders</th>
                            <th>Total Qty</th>
                            <th>Total Amount</th>
                            <th>Last Purchase</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredDistributors.map((d) => (
                            <tr key={d.name}>
                              <td><b>{d.name}</b></td>
                              <td>{d.id}</td>
                              <td>{d.phone}</td>
                              <td>{d.totalOrders}</td>
                              <td>{d.totalQty.toLocaleString("en-IN")}</td>
                              <td>{money(d.totalAmount)}</td>
                              <td>{d.lastDate}</td>
                              <td>
                                <button
                                  type="button"
                                  className="view-btn"
                                  onClick={() => setSelectedDistributor(d)}
                                >
                                  View Details
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
