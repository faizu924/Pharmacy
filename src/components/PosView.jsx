import React, { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ChevronRight,
  CreditCard,
  FileText,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Smartphone,
  Trash2,
  TrendingUp,
  Wallet,
  X,
  XCircle
} from "lucide-react";
import bloomLifeLogo from "../assets/bloomlife-logo.png";
import { exportPosBillPdf } from "../utils/posPdfExport";
import { ReportExportButtons, exportToCsv } from "./inventory/InventoryShared";

function formatDateInput(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}-${m}-${y}` : iso;
}

const INITIAL_POS_ITEMS = [
  { code: "ITM001", name: "Paracetamol 500mg", batch: "Batch001", exp: "31-12-2026", oldStock: "Yes", mrp: 12, price: 10, qty: 2, tax: 18 },
  { code: "ITM002", name: "Amoxicillin 250mg", batch: "Batch001", exp: "15-11-2026", oldStock: "No", mrp: 25, price: 22, qty: 1, tax: 18 },
  { code: "ITM003", name: "Vitamin C 500mg", batch: "Batch003", exp: "20-08-2026", oldStock: "No", mrp: 18, price: 15, qty: 3, tax: 18 }
];

export default function PosView({ medicines = [], bills = [], onUpdateStock, onCreateBill, onNotify }) {
  const [billNo, setBillNo] = useState(`Bill/2026/${String(123 + bills.length).padStart(6, "0")}`);
  const [billDate, setBillDate] = useState("2026-05-24");
  const [patientQuery, setPatientQuery] = useState("");
  const [patientName, setPatientName] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [salesPerson, setSalesPerson] = useState("");

  const [items, setItems] = useState(INITIAL_POS_ITEMS);
  const [editingRow, setEditingRow] = useState(null);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [addMedName, setAddMedName] = useState("");
  const [addMedQty, setAddMedQty] = useState(1);

  // Payment collection state
  const [cashDenom, setCashDenom] = useState("3");
  const [cashCollected, setCashCollected] = useState("100.00");
  const [upiRef, setUpiRef] = useState("UPI 123456789");
  const [upiAmt, setUpiAmt] = useState("0.00");
  const [cardRef, setCardRef] = useState("CARD 123456789");
  const [cardAmt, setCardAmt] = useState("0.00");
  const [insRef, setInsRef] = useState("POL 123456789");
  const [insAmt, setInsAmt] = useState("0.00");

  // Right sidebar interactive state
  const [activeReport, setActiveReport] = useState(null);
  const [returnSearch, setReturnSearch] = useState("");
  const [creditTab, setCreditTab] = useState("Mode");

  const sortedMedicines = useMemo(
    () => [...medicines].sort((a, b) => (a.expiry || "").localeCompare(b.expiry || "")),
    [medicines]
  );

  const patientOptions = useMemo(() => {
    const names = Array.from(new Set(bills.map((b) => b.patient).filter(Boolean)));
    return ["Walk-in Patient", ...names];
  }, [bills]);

  const handlePatientLookup = (val) => {
    setPatientQuery(val);
    const q = val.trim().toLowerCase();
    if (!q) return;
    const hit = bills.find(
      (b) =>
        (b.uhid && b.uhid.toLowerCase().includes(q)) ||
        (b.phone && b.phone.toLowerCase().includes(q))
    );
    if (hit) setPatientName(hit.patient);
  };

  const summary = useMemo(() => {
    const totalQty = items.reduce((s, r) => s + Number(r.qty || 0), 0);
    const sub = items.reduce((s, r) => s + Number(r.price || 0) * Number(r.qty || 0), 0);
    const taxAmt = items.reduce(
      (s, r) => s + Number(r.price || 0) * Number(r.qty || 0) * (Number(r.tax || 0) / 100),
      0
    );
    const grand = sub + taxAmt;
    return { totalItems: items.length, totalQty, sub, taxAmt, grand };
  }, [items]);

  const cashNum = Number(cashCollected || 0);
  const upiNum = Number(upiAmt || 0);
  const cardNum = Number(cardAmt || 0);
  const insNum = Number(insAmt || 0);
  const totalCollectedAmt = Number((cashNum + upiNum + cardNum + insNum).toFixed(2));
  const outstandingAmt = Math.max(0, Number((summary.grand - totalCollectedAmt).toFixed(2)));
  const cashBalance = Math.max(0, totalCollectedAmt - summary.grand);
  const paymentStatusLabel =
    totalCollectedAmt <= 0
      ? "Pending"
      : totalCollectedAmt + 0.005 >= summary.grand
      ? "Paid"
      : "Partial";
  const matchedBillPatient = bills.find(
    (b) => b.patient && patientName && b.patient.toLowerCase() === patientName.toLowerCase()
  );
  const resolvedUhid = matchedBillPatient?.uhid || patientQuery.trim() || "—";
  const generatedStamp = `${new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  })} ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;

  const handleSelectMode = (mode) => {
    setPaymentMode(mode);
    const gStr = summary.grand.toFixed(2);
    if (mode === "Cash") {
      if (Number(cashCollected) < summary.grand) setCashCollected(gStr);
      setUpiAmt("0.00");
      setCardAmt("0.00");
      setInsAmt("0.00");
    } else if (mode === "UPI") {
      setUpiAmt(gStr);
      setCardAmt("0.00");
      setInsAmt("0.00");
    } else if (mode === "CARD") {
      setCardAmt(gStr);
      setUpiAmt("0.00");
      setInsAmt("0.00");
    } else if (mode === "Insurance") {
      setInsAmt(gStr);
      setUpiAmt("0.00");
      setCardAmt("0.00");
    }
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    const med = sortedMedicines.find(
      (m) => m.name.toLowerCase() === addMedName.trim().toLowerCase()
    );
    if (!med) {
      onNotify?.("Please choose a medicine from inventory");
      return;
    }
    const qty = Math.max(1, Number(addMedQty || 1));
    const isOld = sortedMedicines.findIndex((m) => m.id === med.id) === 0 || Number(med.stock) > 20;
    setItems((old) => [
      ...old,
      {
        medId: med.id,
        code: `ITM${String(old.length + 1).padStart(3, "0")}`,
        name: med.name,
        batch: med.batch || "Batch001",
        exp: formatDateInput(med.expiry) || "31-12-2026",
        oldStock: isOld ? "Yes" : "No",
        mrp: Number(med.mrp || 20),
        price: Number(med.salePrice || med.mrp || 15),
        qty,
        tax: 18
      }
    ]);
    setAddMedName("");
    setAddMedQty(1);
    setShowAddPicker(false);
  };

  const handleSaveBill = () => {
    if (items.length === 0) {
      onNotify?.("Add at least one item before saving the bill");
      return;
    }
    items.forEach((it) => {
      const match =
        (it.medId && medicines.find((m) => m.id === it.medId)) ||
        medicines.find((m) => m.name.toLowerCase().includes(it.name.toLowerCase().split(" ")[0]));
      if (match && Number(it.qty) > 0) {
        onUpdateStock?.(match.id, -Number(it.qty));
      }
    });
    onCreateBill?.({
      patient: patientName || "Walk-in Patient",
      phone: patientQuery,
      subTotal: Number(summary.sub.toFixed(2)),
      gst: Number(summary.taxAmt.toFixed(2)),
      amount: Number(summary.grand.toFixed(2)),
      items: items.map((it) => ({
        name: it.name,
        qty: Number(it.qty),
        rate: Number(it.price),
        price: Number(it.price)
      }))
    });
    setBillNo(`Bill/2026/${String(124 + bills.length).padStart(6, "0")}`);
  };

  const handleClear = () => {
    setItems([]);
    setCashCollected("0.00");
    setUpiAmt("0.00");
    setCardAmt("0.00");
    setInsAmt("0.00");
    onNotify?.("POS bill cleared");
  };

  const handleReset = () => {
    setItems(INITIAL_POS_ITEMS);
    setPatientName("");
    setPatientQuery("");
    setCashCollected("100.00");
    setUpiAmt("0.00");
    setCardAmt("0.00");
    setInsAmt("0.00");
    onNotify?.("POS draft reset");
  };

  const matchingReturnBills = useMemo(() => {
    const q = returnSearch.trim().toLowerCase();
    if (!q) return [];
    return bills.filter(
      (b) =>
        b.id.toLowerCase().includes(q) ||
        b.patient.toLowerCase().includes(q) ||
        (b.items || []).some((it) => it.name.toLowerCase().includes(q))
    );
  }, [bills, returnSearch]);

  const doExcel = () => {
    exportToCsv(
      `pos-${billNo.replace(/\//g, "-")}.csv`,
      ["#", "Item Code", "Item Name", "Batch", "Expiry", "MRP", "Price", "Qty", "Tax %", "Amount"],
      items.map((r, i) => [
        i + 1,
        r.code,
        r.name,
        r.batch,
        r.exp,
        r.mrp,
        r.price,
        r.qty,
        r.tax,
        (Number(r.price) * Number(r.qty) * (1 + Number(r.tax) / 100)).toFixed(2)
      ])
    );
    onNotify?.("POS Bill exported to CSV");
  };

  const doPdfExport = async () => {
    try {
      const res = await exportPosBillPdf({
        hospital: {
          name: "BloomLife Hospital",
          department: "OP Pharmacy",
          address: "123, Health City Road, Nungambakkam, Chennai - 600034, Tamil Nadu, India",
          contact: "Tel: +91 44 1234 5678 | info@bloomlifehospital.com | www.bloomlifehospital.com"
        },
        billNo,
        billDate: formatDateInput(billDate),
        patientUhid: resolvedUhid,
        patientName: patientName || "Walk-in Patient",
        paymentTerms: paymentMode,
        salesPerson: salesPerson || "Not Specified",
        generatedStamp,
        items,
        summary,
        payment: {
          cashDenom,
          cashNum,
          upiRef,
          upiNum,
          cardRef,
          cardNum,
          insRef,
          insNum,
          totalCollectedAmt,
          cashBalance,
          outstandingAmt,
          paymentStatusLabel
        }
      });
      onNotify?.(`Downloaded ${res.filename}`);
    } catch {
      onNotify?.("Could not generate PDF. Please try again.");
    }
  };

  return (
    <div className="erp-page pos-screen">
      <div className="pos-screen-only">
      <div className="erp-mod-header">
        <h2 className="erp-mod-title">POS</h2>
        <div className="erp-mod-actions">
          <ReportExportButtons
            onExcel={doExcel}
            onPdf={doPdfExport}
            onRefresh={() => onNotify?.("POS counter synced with live batch stock")}
          />
        </div>
      </div>

      {/* Top Filter Criteria */}
      <div className="erp-card">
        <h4 className="erp-sec-title">Filter Criteria</h4>
        <div className="erp-fields-6">
          <label>
            <span>Bill No<em>*</em></span>
            <input value={billNo} onChange={(e) => setBillNo(e.target.value)} />
          </label>
          <label>
            <span>Bill Date<em>*</em></span>
            <input type="date" value={billDate} onChange={(e) => setBillDate(e.target.value)} />
          </label>
          <label>
            <span>Patient Search (UHID / Mobile No)</span>
            <input
              value={patientQuery}
              onChange={(e) => handlePatientLookup(e.target.value)}
              placeholder="Enter UHID or Mobile No"
            />
          </label>
          <label>
            <span>Patient Name</span>
            <select value={patientName} onChange={(e) => setPatientName(e.target.value)}>
              <option value="">Select Patient</option>
              {patientOptions.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Payment Terms<em>*</em></span>
            <select value={paymentMode} onChange={(e) => handleSelectMode(e.target.value)}>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CARD">CARD</option>
              <option value="Insurance">Insurance</option>
            </select>
          </label>
          <label>
            <span>Sales Person</span>
            <select value={salesPerson} onChange={(e) => setSalesPerson(e.target.value)}>
              <option value="">Select Sales Person</option>
              <option>Ramesh Kumar</option>
              <option>Sathish Kumar</option>
              <option>Divya R</option>
            </select>
          </label>
        </div>
      </div>

      {/* Main Split: Left (Items + Payment Collection + Actions) | Right (Bill Summary + Reports + Return + Credit) */}
      <div className="pos-main-grid">
        <div className="pos-left-col">
          {/* Item Details */}
          <div className="erp-card">
            <div className="erp-card-head">
              <div className="pos-items-title-group">
                <h4>Item Details</h4>
                <small className="muted">(Old stock will be shown first in batch-wise order)</small>
              </div>
              <button
                type="button"
                className="pos-add-item-pill"
                onClick={() => setShowAddPicker((s) => !s)}
              >
                <Plus size={13} /> Add Item
              </button>
            </div>

            {showAddPicker && (
              <form className="op-inline-form" style={{ marginBottom: 12 }} onSubmit={handleAddItem}>
                <input
                  list="pos-med-list"
                  value={addMedName}
                  onChange={(e) => setAddMedName(e.target.value)}
                  placeholder="Select medicine (oldest batch prioritized)..."
                  required
                />
                <input
                  type="number"
                  min="1"
                  style={{ maxWidth: 90 }}
                  value={addMedQty}
                  onChange={(e) => setAddMedQty(e.target.value)}
                  placeholder="Qty"
                />
                <button type="submit" className="erp-btn-primary">Add to Bill</button>
              </form>
            )}
            <datalist id="pos-med-list">
              {sortedMedicines.map((m) => (
                <option key={m.id} value={m.name} />
              ))}
            </datalist>

            <div className="table-wrap">
              <table className="erp-table compact">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Item Code</th>
                    <th>Item Name</th>
                    <th>Batch No</th>
                    <th>Expiry Date</th>
                    <th>Old Stock</th>
                    <th>MRP (₹)</th>
                    <th>Price (₹)</th>
                    <th>Qty</th>
                    <th>Tax</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="po-empty-row">
                        No items in bill. Click &quot;+ Add Item&quot; to scan or select medicines.
                      </td>
                    </tr>
                  ) : (
                    items.map((r, idx) => {
                      const rowAmt = Number(r.price || 0) * Number(r.qty || 0) * (1 + Number(r.tax || 0) / 100);
                      const isEditing = editingRow === idx;
                      return (
                        <tr key={`${r.code}-${idx}`}>
                          <td>{idx + 1}</td>
                          <td>{r.code}</td>
                          <td><b>{r.name}</b></td>
                          <td>{r.batch}</td>
                          <td>{r.exp}</td>
                          <td>
                            <b className={r.oldStock === "Yes" ? "erp-green-amt" : "danger-txt"}>
                              {r.oldStock}
                            </b>
                          </td>
                          <td>{Number(r.mrp).toFixed(2)}</td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                className="erp-cell-inp xs"
                                value={r.price}
                                onChange={(e) => setItems((o) => o.map((x, i) => (i === idx ? { ...x, price: e.target.value } : x)))}
                              />
                            ) : (
                              Number(r.price).toFixed(2)
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                min="1"
                                className="erp-cell-inp xs"
                                value={r.qty}
                                onChange={(e) => setItems((o) => o.map((x, i) => (i === idx ? { ...x, qty: e.target.value } : x)))}
                              />
                            ) : (
                              r.qty
                            )}
                          </td>
                          <td>{r.tax}</td>
                          <td><b>{rowAmt.toFixed(2)}</b></td>
                          <td>
                            <div className="actions">
                              <button
                                type="button"
                                className="icon-btn"
                                title={isEditing ? "Save row" : "Edit row"}
                                onClick={() => setEditingRow(isEditing ? null : idx)}
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn red-action"
                                title="Delete row"
                                onClick={() => setItems((o) => o.filter((_, i) => i !== idx))}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Collection */}
          <div className="erp-card">
            <h4 className="erp-sec-title">Payment Collection</h4>
            <div className="pos-pay-cards">
              <div
                className={`pos-pay-card cash ${paymentMode === "Cash" ? "selected" : ""}`}
                onClick={() => handleSelectMode("Cash")}
              >
                <div className="pos-pay-card-head green">
                  <Wallet size={15} /> <span>Cash</span>
                </div>
                <div className="pos-pay-kv">
                  <span>Denomination</span>
                  <input value={cashDenom} onChange={(e) => setCashDenom(e.target.value)} />
                </div>
                <div className="pos-pay-kv">
                  <span>Total Collection</span>
                  <input value={cashCollected} onChange={(e) => setCashCollected(e.target.value)} />
                </div>
                <div className="pos-pay-kv">
                  <span>Balance</span>
                  <b>{cashBalance.toFixed(2)}</b>
                </div>
              </div>

              <div
                className={`pos-pay-card upi ${paymentMode === "UPI" ? "selected" : ""}`}
                onClick={() => handleSelectMode("UPI")}
              >
                <div className="pos-pay-card-head purple">
                  <Smartphone size={15} /> <span>UPI</span>
                </div>
                <div className="pos-pay-kv">
                  <span>Reference No</span>
                  <input value={upiRef} onChange={(e) => setUpiRef(e.target.value)} />
                </div>
                <div className="pos-pay-kv">
                  <span>UPI Amount (₹)</span>
                  <input value={upiAmt} onChange={(e) => setUpiAmt(e.target.value)} />
                </div>
                <div className="pos-pay-badges">GPay · PhonePe · Paytm · BHIM</div>
              </div>

              <div
                className={`pos-pay-card card ${paymentMode === "CARD" ? "selected" : ""}`}
                onClick={() => handleSelectMode("CARD")}
              >
                <div className="pos-pay-card-head blue">
                  <CreditCard size={15} /> <span>CARD</span>
                </div>
                <div className="pos-pay-kv">
                  <span>Reference No</span>
                  <input value={cardRef} onChange={(e) => setCardRef(e.target.value)} />
                </div>
                <div className="pos-pay-kv">
                  <span>Card Amount (₹)</span>
                  <input value={cardAmt} onChange={(e) => setCardAmt(e.target.value)} />
                </div>
                <div className="pos-pay-badges">VISA · MasterCard · RuPay</div>
              </div>

              <div
                className={`pos-pay-card insurance ${paymentMode === "Insurance" ? "selected" : ""}`}
                onClick={() => handleSelectMode("Insurance")}
              >
                <div className="pos-pay-card-head amber">
                  <ShieldCheck size={15} /> <span>Insurance</span>
                </div>
                <div className="pos-pay-kv">
                  <span>Claim Ref No</span>
                  <input value={insRef} onChange={(e) => setInsRef(e.target.value)} />
                </div>
                <div className="pos-pay-kv">
                  <span>Claim Amount (₹)</span>
                  <input value={insAmt} onChange={(e) => setInsAmt(e.target.value)} />
                </div>
                <div className="pos-pay-badges">Star Health · MediAssist · CGHS</div>
              </div>
            </div>

            <div className="pos-mode-bar">
              <b>Payment Mode Option :</b>
              <div className="pos-mode-pills">
                {[
                  { id: "Cash", icon: Wallet, cls: "green" },
                  { id: "UPI", icon: Smartphone, cls: "purple" },
                  { id: "CARD", icon: CreditCard, cls: "blue" },
                  { id: "Insurance", icon: ShieldCheck, cls: "amber" }
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className={`pos-mode-opt ${m.cls} ${paymentMode === m.id ? "active" : ""}`}
                      onClick={() => handleSelectMode(m.id)}
                    >
                      <Icon size={14} /> {m.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom 4 Action Buttons */}
          <div className="pos-bottom-btns">
            <button type="button" className="pos-big-btn green" onClick={handleSaveBill}>
              <Save size={15} /> Save Bill
            </button>
            <button type="button" className="pos-big-btn blue" onClick={() => window.print()}>
              <Printer size={15} /> Print Bill
            </button>
            <button type="button" className="pos-big-btn amber" onClick={handleReset}>
              <RotateCcw size={15} /> Reset
            </button>
            <button type="button" className="pos-big-btn red" onClick={handleClear}>
              <XCircle size={15} /> Clear
            </button>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="pos-right-col">
          {/* Bill Summary */}
          <div className="erp-card">
            <h4 className="erp-sec-title">Bill Summary</h4>
            <div className="pos-summary-kv">
              <div><span>Total Items</span><b>{summary.totalItems}</b></div>
              <div><span>Total Quantity</span><b>{summary.totalQty}</b></div>
              <div><span>Sub Total (Before Tax)</span><b>₹{summary.sub.toFixed(2)}</b></div>
              <div><span>Total Tax Amount (18%)</span><b>₹{summary.taxAmt.toFixed(2)}</b></div>
              <div className="pos-grand-row">
                <span>Grand Total (Payable)</span>
                <b>₹{summary.grand.toFixed(2)}</b>
              </div>
            </div>
          </div>

          {/* Reports */}
          <div className="erp-card pos-no-print">
            <h4 className="erp-sec-title">Reports</h4>
            <div className="pos-reports-stack">
              {[
                { id: "Sales Reports", icon: TrendingUp },
                { id: "Credit Bill Reports", icon: FileText },
                { id: "Credit Sale Reports", icon: CreditCard },
                { id: "Fund Collection Reports", icon: ArrowLeftRight }
              ].map((rep) => {
                const Icon = rep.icon;
                return (
                  <button
                    key={rep.id}
                    type="button"
                    className={`pos-report-row ${activeReport === rep.id ? "active" : ""}`}
                    onClick={() => setActiveReport(activeReport === rep.id ? null : rep.id)}
                  >
                    <span><Icon size={15} /> {rep.id}</span>
                    <ChevronRight size={15} />
                  </button>
                );
              })}
            </div>
            {activeReport && (
              <div className="pos-report-preview">
                <div className="pos-report-prev-head">
                  <b>{activeReport}</b>
                  <button type="button" onClick={() => setActiveReport(null)}><X size={13} /></button>
                </div>
                <small>
                  Total Bills: <b>{bills.length}</b> · Collection:{" "}
                  <b>₹{bills.reduce((s, b) => s + Number(b.total || 0), 0).toFixed(2)}</b>
                </small>
              </div>
            )}
          </div>

          {/* Return (Item-Wise Return) */}
          <div className="erp-card pos-no-print">
            <h4 className="erp-sec-title">
              Return <small className="danger-txt">(Item-Wise Return)</small>
            </h4>
            <label className="pos-return-search">
              <span>Bill Search</span>
              <div className="input-with-icon">
                <input
                  value={returnSearch}
                  onChange={(e) => setReturnSearch(e.target.value)}
                  placeholder="Search by Bill no / Item"
                />
                <Search size={14} />
              </div>
            </label>
            {matchingReturnBills.length > 0 && (
              <div className="pos-return-hits">
                {matchingReturnBills.slice(0, 3).map((b) => (
                  <div key={b.id} className="pos-return-hit-row">
                    <div><b>{b.id}</b><small>{b.patient}</small></div>
                    <button
                      type="button"
                      className="btn light op-mini-btn"
                      onClick={() => {
                        (b.items || []).forEach((it) => {
                          const med = medicines.find((m) => m.name === it.name);
                          if (med) onUpdateStock?.(med.id, Number(it.qty || 1));
                        });
                        onNotify?.(`Item return processed for ${b.id}`);
                        setReturnSearch("");
                      }}
                    >
                      Return
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Credit Bill Collection */}
          <div className="erp-card pos-no-print">
            <h4 className="erp-sec-title">Credit Bill Collection</h4>
            <div className="pos-credit-tabs">
              {["Bill Search", "Payment Collection", "Payment Mode Option"].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={creditTab === t ? "active" : ""}
                  onClick={() => setCreditTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="pos-credit-body">
              {creditTab === "Bill Search" ? (
                <span>Unpaid Credit Bills: {bills.filter((b) => b.status !== "Paid").length}</span>
              ) : creditTab === "Payment Collection" ? (
                <span>Pending Due Collection: ₹0.00</span>
              ) : (
                <span>Active Mode: <b>{paymentMode}</b></span>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* DEDICATED PRINT-READY POS PDF TEMPLATE (Hidden on screen, printed in A4 Landscape) */}
      <div className="pos-print-only">
        <div className="pos-pdf-doc">
          {/* Section 1: Hospital Header */}
          <header className="pos-pdf-header">
            <div className="pos-pdf-hosp-row">
              <div className="pos-pdf-brand">
                <img src={bloomLifeLogo} alt="BloomLife Hospital" className="pos-pdf-logo" />
                <div>
                  <h1>BloomLife Hospital</h1>
                  <p>123, Health City Road, Nungambakkam, Chennai - 600034, Tamil Nadu, India</p>
                  <p>Tel: +91 44 1234 5678 | info@bloomlifehospital.com | www.bloomlifehospital.com</p>
                </div>
              </div>
              <div className="pos-pdf-meta-right">
                <div><span>Department:</span><b>OP Pharmacy</b></div>
                <div><span>Bill Ref:</span><b>{billNo}</b></div>
                <div><span>Report Date:</span><b>{generatedStamp}</b></div>
              </div>
            </div>
            <div className="pos-pdf-title-band">
              <h2>PHARMACY POS REPORT</h2>
            </div>
          </header>

          {/* Section 2: Bill and Patient Details */}
          <section className="pos-pdf-info-grid">
            <div className="pos-pdf-info-col">
              <div><span>Bill Number</span><b>{billNo}</b></div>
              <div><span>Bill Date</span><b>{formatDateInput(billDate)}</b></div>
              <div><span>Patient UHID / Mobile</span><b>{resolvedUhid}</b></div>
            </div>
            <div className="pos-pdf-info-col">
              <div><span>Patient Name</span><b>{patientName || "Walk-in Patient"}</b></div>
              <div><span>Payment Terms</span><b>{paymentMode}</b></div>
              <div><span>Sales Person</span><b>{salesPerson || "Not Specified"}</b></div>
            </div>
          </section>

          {/* Section 3: Item Details Table */}
          <section className="pos-pdf-section">
            <h3 className="pos-pdf-sec-heading">Item Details</h3>
            <table className="pos-pdf-table">
              <thead>
                <tr>
                  <th className="col-c">S.No</th>
                  <th>Item Code</th>
                  <th className="col-name">Item Name</th>
                  <th>Batch No</th>
                  <th>Expiry Date</th>
                  <th className="col-c">Old Stock</th>
                  <th className="col-r">MRP (₹)</th>
                  <th className="col-r">Selling Price (₹)</th>
                  <th className="col-r">Qty</th>
                  <th className="col-r">Tax (%)</th>
                  <th className="col-r">Final Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="col-c">No items in current POS bill.</td>
                  </tr>
                ) : (
                  items.map((r, idx) => {
                    const rowAmt =
                      Number(r.price || 0) * Number(r.qty || 0) * (1 + Number(r.tax || 0) / 100);
                    return (
                      <tr key={`${r.code}-${idx}`}>
                        <td className="col-c">{idx + 1}</td>
                        <td>{r.code}</td>
                        <td className="col-name"><b>{r.name}</b></td>
                        <td>{r.batch}</td>
                        <td>{r.exp}</td>
                        <td className="col-c">{r.oldStock}</td>
                        <td className="col-r">₹{Number(r.mrp || 0).toFixed(2)}</td>
                        <td className="col-r">₹{Number(r.price || 0).toFixed(2)}</td>
                        <td className="col-r">{r.qty}</td>
                        <td className="col-r">{Number(r.tax || 0)}%</td>
                        <td className="col-r"><b>₹{rowAmt.toFixed(2)}</b></td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>

          {/* Sections 4 & 5: Payment Collection + Bill Summary (kept together) */}
          <section className="pos-pdf-bottom-split">
            <div className="pos-pdf-pay-box">
              <h3 className="pos-pdf-sec-heading">Payment Collection</h3>
              <table className="pos-pdf-table compact">
                <thead>
                  <tr>
                    <th>Payment Mode</th>
                    <th>Reference / Denomination</th>
                    <th className="col-r">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>Cash</b></td>
                    <td>Denomination: {cashDenom || "—"}</td>
                    <td className="col-r">₹{cashNum.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td><b>UPI</b></td>
                    <td>{upiNum > 0 ? upiRef : "—"}</td>
                    <td className="col-r">₹{upiNum.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td><b>Card</b></td>
                    <td>{cardNum > 0 ? cardRef : "—"}</td>
                    <td className="col-r">₹{cardNum.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td><b>Insurance</b></td>
                    <td>{insNum > 0 ? insRef : "—"}</td>
                    <td className="col-r">₹{insNum.toFixed(2)}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}><b>Total Amount Collected</b></td>
                    <td className="col-r"><b>₹{totalCollectedAmt.toFixed(2)}</b></td>
                  </tr>
                  <tr>
                    <td colSpan={2}>
                      <b>{cashBalance > 0 ? "Change Payable" : "Outstanding Balance"}</b>
                    </td>
                    <td className="col-r">
                      <b>₹{(cashBalance > 0 ? cashBalance : outstandingAmt).toFixed(2)}</b>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2}><b>Payment Status</b></td>
                    <td className="col-r"><b>{paymentStatusLabel}</b></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="pos-pdf-summary-box">
              <h3 className="pos-pdf-sec-heading">Bill Summary</h3>
              <div className="pos-pdf-summary-list">
                <div><span>Total Items</span><b>{summary.totalItems}</b></div>
                <div><span>Total Quantity</span><b>{summary.totalQty}</b></div>
                <div><span>Subtotal Before Tax</span><b>₹{summary.sub.toFixed(2)}</b></div>
                <div><span>Total Tax Amount</span><b>₹{summary.taxAmt.toFixed(2)}</b></div>
                <div className="pos-pdf-grand-total">
                  <span>Grand Total Payable</span>
                  <b>₹{summary.grand.toFixed(2)}</b>
                </div>
              </div>
            </div>
          </section>

          {/* Section 6: Footer */}
          <footer className="pos-pdf-footer">
            <div className="pos-pdf-gen-meta">
              <span>Generated Date &amp; Time: <b>{generatedStamp}</b></span>
              <span>Generated By: <b>{salesPerson || "OP Pharmacy Counter"}</b></span>
            </div>
            <div className="pos-pdf-sign-row">
              <div>
                <div className="pos-pdf-sig-line" />
                <b>Prepared By</b>
                <small>{salesPerson || "Counter Pharmacist"}</small>
              </div>
              <div>
                <div className="pos-pdf-sig-line" />
                <b>Authorized Signature</b>
                <small>BloomLife Hospital Pharmacy</small>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
