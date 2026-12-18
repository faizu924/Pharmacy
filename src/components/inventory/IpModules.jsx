import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  XCircle
} from "lucide-react";
import {
  AttachmentsBox,
  KpiStrip,
  ModHeader,
  NotesBox,
  ReportExportButtons,
  exportToCsv
} from "./InventoryShared";
import { Package, Boxes, AlertTriangle, ClipboardList, Calendar } from "lucide-react";

export function IpQuickItemSearchWidget({ medicines = [], onSelectForOrder, expandedDefault = false }) {
  const [searchMode, setSearchMode] = useState("Item Search");
  const [query, setQuery] = useState("");
  const [showTable, setShowTable] = useState(expandedDefault);

  const enrichedMeds = useMemo(
    () =>
      medicines.map((m, i) => ({
        ...m,
        stockCode: `STK-${String(m.id || i + 1).padStart(4, "0")}`,
        productType: m.type || m.category || "Tablet",
        genericName: m.generic || m.description || m.category || "Generic Formulation"
      })),
    [medicines]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q && !expandedDefault) return [];
    return enrichedMeds.filter((m) => {
      if (!q) return true;
      if (searchMode === "Generic Search") {
        return (
          m.genericName.toLowerCase().includes(q) ||
          m.name.toLowerCase().includes(q) ||
          (m.batch || "").toLowerCase().includes(q)
        );
      }
      if (searchMode === "Stock Code Search") {
        return (
          m.stockCode.toLowerCase().includes(q) ||
          (m.batch || "").toLowerCase().includes(q) ||
          (m.hsnCode || "").toLowerCase().includes(q)
        );
      }
      return (
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.stockCode.toLowerCase().includes(q) ||
        (m.batch || "").toLowerCase().includes(q) ||
        m.productType.toLowerCase().includes(q)
      );
    });
  }, [enrichedMeds, query, searchMode, expandedDefault]);

  return (
    <div className="ip-search-widget">
      <div className="ip-search-bar-top">
        <div className="ip-search-mode-pills">
          {["Item Search", "Generic Search", "Stock Code Search"].map((mode) => (
            <button
              key={mode}
              type="button"
              className={`ip-search-mode-btn ${searchMode === mode ? "active" : ""}`}
              onClick={() => {
                setSearchMode(mode);
                setShowTable(true);
              }}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="ip-search-input-wrap">
          <Search size={14} className="ip-search-ico" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowTable(true);
            }}
            placeholder={
              searchMode === "Generic Search"
                ? "Search by Generic Name, Item Name or Batch No..."
                : searchMode === "Stock Code Search"
                ? "Search by Stock Code (e.g. STK-0001) or Batch No..."
                : "Search by Code, Batch No, Product Type, Item Name, Generic Name..."
            }
          />
          {query && (
            <button
              type="button"
              className="ip-search-clear"
              onClick={() => setQuery("")}
              title="Clear search"
            >
              <XCircle size={14} />
            </button>
          )}
        </div>
      </div>

      {(showTable || expandedDefault) && (
        <div className="table-wrap" style={{ marginTop: 10 }}>
          <table className="erp-table compact">
            <thead>
              <tr>
                <th>Code</th>
                <th>Batch No</th>
                <th>Product Type</th>
                <th>Item Name</th>
                <th>Generic Name</th>
                <th>Quantity In Hand</th>
                {onSelectForOrder && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {results.length === 0 ? (
                <tr>
                  <td colSpan={onSelectForOrder ? 7 : 6} className="po-empty-row">
                    {query.trim()
                      ? `No matching items found for "${query}" in ${searchMode}.`
                      : "Type to search inventory by Code, Batch No, Product Type, Item Name, or Generic Name."}
                  </td>
                </tr>
              ) : (
                results.map((m) => (
                  <tr key={m.id}>
                    <td><b>{m.stockCode}</b></td>
                    <td>{m.batch}</td>
                    <td><span className="pill blue">{m.productType}</span></td>
                    <td><b>{m.name}</b></td>
                    <td>{m.genericName}</td>
                    <td><span className="qty-chip">{m.stock}</span></td>
                    {onSelectForOrder && (
                      <td>
                        <button
                          type="button"
                          className="btn blue-soft-btn op-mini-btn"
                          onClick={() => onSelectForOrder(m)}
                        >
                          + Order
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function IpLocationTransferView({ medicines = [], onBack, onNotify }) {
  const [fromLoc, setFromLoc] = useState("Main IP Store");
  const [toLoc, setToLoc] = useState("ICU Ward Store");
  const [transferDate, setTransferDate] = useState("2026-05-16");
  const [items, setItems] = useState(() =>
    medicines.slice(0, 3).map((m, idx) => ({
      code: `STK-${String(m.id || idx + 1).padStart(4, "0")}`,
      name: m.name,
      batch: m.batch || `B2405${idx + 1}`,
      exp: m.expiry || "2027-06-30",
      avail: Number(m.stock || 50),
      qty: 10 + idx * 5,
      unit: m.type || "Strip"
    }))
  );
  const [files, setFiles] = useState([{ name: "Transfer_Slip.pdf", size: "140 KB" }]);
  const [notes, setNotes] = useState("Inter-department ward transfer verified by duty pharmacist.");

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Item Location Transfer"
        onBack={onBack}
        title="Item Location Transfer"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}><XCircle size={14} /> Cancel</button>
            <button
              type="button"
              className="erp-btn-primary"
              onClick={() => {
                onNotify?.(`Transferred ${items.length} item(s) from ${fromLoc} to ${toLoc}`);
                onBack();
              }}
            >
              <Send size={14} /> Confirm Transfer
            </button>
          </>
        }
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">Transfer Details</h4>
        <div className="erp-fields-4">
          <label><span>Transfer No<em>*</em></span><input defaultValue="TRF / 2026 / 000042" /></label>
          <label><span>Transfer Date<em>*</em></span><input type="date" value={transferDate} onChange={(e) => setTransferDate(e.target.value)} /></label>
          <label>
            <span>From Location<em>*</em></span>
            <select value={fromLoc} onChange={(e) => setFromLoc(e.target.value)}>
              <option>Main IP Store</option>
              <option>Central Pharmacy Store</option>
              <option>ICU Ward Store</option>
            </select>
          </label>
          <label>
            <span>To Location<em>*</em></span>
            <select value={toLoc} onChange={(e) => setToLoc(e.target.value)}>
              <option>ICU Ward Store</option>
              <option>OT Pharmacy</option>
              <option>CCU Ward</option>
              <option>General Ward A</option>
              <option>Maternity Ward</option>
            </select>
          </label>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Items to Transfer</h4>
          <button
            type="button"
            className="btn blue-soft-btn op-mini-btn"
            onClick={() =>
              setItems((o) => [
                ...o,
                { code: "STK-0009", name: medicines[3]?.name || "Pantoprazole 40mg", batch: "B240599", exp: "2027-08-30", avail: 80, qty: 15, unit: "Strip" }
              ])
            }
          >
            <Plus size={13} /> Add Item
          </button>
        </div>
        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr><th>S. No.</th><th>Code</th><th>Item Name</th><th>Batch No</th><th>Expiry</th><th>Available Qty</th><th>Transfer Qty</th><th>Unit</th><th>Action</th></tr>
            </thead>
            <tbody>
              {items.map((r, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{r.code}</td>
                  <td><b>{r.name}</b></td>
                  <td>{r.batch}</td>
                  <td>{r.exp}</td>
                  <td><b className="erp-green-amt">{r.avail}</b></td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      className="erp-cell-inp xs"
                      value={r.qty}
                      onChange={(e) => setItems((o) => o.map((x, idx) => (idx === i ? { ...x, qty: e.target.value } : x)))}
                    />
                  </td>
                  <td>{r.unit}</td>
                  <td>
                    <button type="button" className="icon-btn red-action" onClick={() => setItems((o) => o.filter((_, idx) => idx !== i))}>
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-2">
        <AttachmentsBox files={files} onAddFiles={(p) => setFiles((o) => [...o, ...p])} onRemoveFile={(i) => setFiles((o) => o.filter((_, idx) => idx !== i))} />
        <NotesBox value={notes} onChange={setNotes} />
      </div>
    </div>
  );
}

export function IpPatientIssueView({ medicines = [], onIssueStock, onBack, onNotify }) {
  const [uhid, setUhid] = useState("IP-12345-1");
  const [patientName, setPatientName] = useState("Ramesh Kumar");
  const [wardBed, setWardBed] = useState("ICU — Bed 04");
  const [doctor, setDoctor] = useState("Dr. Prasanth");
  const [items, setItems] = useState(() =>
    medicines.slice(0, 3).map((m) => ({
      medId: m.id,
      name: m.name,
      batch: m.batch || "BATCH-01",
      exp: m.expiry || "2027-05-06",
      avail: Number(m.stock || 50),
      issueQty: 5,
      rate: Number(m.salePrice || 15)
    }))
  );

  const totalAmt = items.reduce((s, r) => s + Number(r.issueQty || 0) * Number(r.rate || 0), 0);

  const handleSubmit = () => {
    items.forEach((it) => {
      if (it.medId && Number(it.issueQty) > 0) onIssueStock?.(it.medId, -Number(it.issueQty));
    });
    onNotify?.(`Issued inpatient medicines to ${patientName} (${wardBed})`);
    onBack();
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Patient Issue"
        onBack={onBack}
        title="IP Pharmacy — Patient Issue"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}><XCircle size={14} /> Cancel</button>
            <button type="button" className="erp-btn-primary" onClick={handleSubmit}><Send size={14} /> Issue to Patient</button>
          </>
        }
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">Inpatient Details</h4>
        <div className="erp-fields-4">
          <label><span>IP / UHID No<em>*</em></span><input value={uhid} onChange={(e) => setUhid(e.target.value)} /></label>
          <label><span>Patient Name<em>*</em></span><input value={patientName} onChange={(e) => setPatientName(e.target.value)} /></label>
          <label>
            <span>Ward / OT / CCU<em>*</em></span>
            <select value={wardBed} onChange={(e) => setWardBed(e.target.value)}>
              <option>ICU — Bed 04</option>
              <option>CCU — Bed 02</option>
              <option>General Ward — Bed 12</option>
              <option>OT Theater 1</option>
              <option>Maternity Ward — Bed 06</option>
            </select>
          </label>
          <label><span>Prescribing Doctor</span><input value={doctor} onChange={(e) => setDoctor(e.target.value)} /></label>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Medicines to Issue</h4>
          <button
            type="button"
            className="btn blue-soft-btn op-mini-btn"
            onClick={() =>
              medicines[3] &&
              setItems((o) => [
                ...o,
                { medId: medicines[3].id, name: medicines[3].name, batch: medicines[3].batch, exp: medicines[3].expiry, avail: medicines[3].stock, issueQty: 5, rate: Number(medicines[3].salePrice || 15) }
              ])
            }
          >
            <Plus size={13} /> Add Item
          </button>
        </div>
        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr><th>S. No.</th><th>Medicine</th><th>Batch</th><th>Expiry</th><th>Available</th><th>Issue Qty</th><th>Rate (₹)</th><th>Amount (₹)</th><th>Action</th></tr>
            </thead>
            <tbody>
              {items.map((r, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td><b>{r.name}</b></td>
                  <td>{r.batch}</td>
                  <td>{r.exp}</td>
                  <td><b className="erp-green-amt">{r.avail}</b></td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      className="erp-cell-inp xs"
                      value={r.issueQty}
                      onChange={(e) => setItems((o) => o.map((x, idx) => (idx === i ? { ...x, issueQty: e.target.value } : x)))}
                    />
                  </td>
                  <td>{r.rate.toFixed(2)}</td>
                  <td><b>{(Number(r.issueQty || 0) * Number(r.rate || 0)).toFixed(2)}</b></td>
                  <td><button type="button" className="icon-btn red-action" onClick={() => setItems((o) => o.filter((_, idx) => idx !== i))}><Trash2 size={13} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="erp-table-summary-right">
          <span>Total Items: <b>{items.length}</b></span>
          <span>Total Value: <b className="erp-green-amt">₹ {totalAmt.toFixed(2)}</b></span>
        </div>
      </div>
    </div>
  );
}

export function IpPatientReturnsView({ medicines = [], onRestoreStock, onBack, onNotify }) {
  const [uhid, setUhid] = useState("IP-12345-1");
  const [patientName, setPatientName] = useState("Ramesh Kumar");
  const [ward, setWard] = useState("ICU Ward");
  const [rows, setRows] = useState(() =>
    medicines.slice(0, 2).map((m) => ({
      medId: m.id,
      name: m.name,
      batch: m.batch,
      issuedQty: 10,
      returnQty: 4,
      condition: "Unused Sealed",
      rate: Number(m.salePrice || 15)
    }))
  );

  const refundVal = rows.reduce((s, r) => s + Number(r.returnQty || 0) * Number(r.rate || 0), 0);

  const handleConfirm = () => {
    rows.forEach((r) => {
      if (r.medId && Number(r.returnQty) > 0) onRestoreStock?.(r.medId, Number(r.returnQty));
    });
    onNotify?.(`Patient return credited (₹${refundVal.toFixed(2)}) & stock restored`);
    onBack();
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Patient Returns"
        onBack={onBack}
        title="IP Pharmacy — Patient Returns"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}><XCircle size={14} /> Cancel</button>
            <button type="button" className="erp-btn-primary" onClick={handleConfirm}><CheckCircle2 size={14} /> Confirm Return</button>
          </>
        }
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">Return Details</h4>
        <div className="erp-fields-4">
          <label><span>Return No</span><input defaultValue="PRET / 2026 / 0019" /></label>
          <label><span>IP / UHID</span><input value={uhid} onChange={(e) => setUhid(e.target.value)} /></label>
          <label><span>Patient Name</span><input value={patientName} onChange={(e) => setPatientName(e.target.value)} /></label>
          <label><span>Ward</span><input value={ward} onChange={(e) => setWard(e.target.value)} /></label>
        </div>
      </div>

      <div className="erp-card">
        <h4 className="erp-sec-title">Returned Ward Medicines</h4>
        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr><th>S. No.</th><th>Medicine</th><th>Batch</th><th>Issued Qty</th><th>Return Qty</th><th>Condition</th><th>Rate (₹)</th><th>Credit Value (₹)</th></tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td><b>{r.name}</b></td>
                  <td>{r.batch}</td>
                  <td>{r.issuedQty}</td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      max={r.issuedQty}
                      className="erp-cell-inp xs"
                      value={r.returnQty}
                      onChange={(e) => setRows((o) => o.map((x, idx) => (idx === i ? { ...x, returnQty: e.target.value } : x)))}
                    />
                  </td>
                  <td>
                    <select className="erp-cell-inp md" value={r.condition} onChange={(e) => setRows((o) => o.map((x, idx) => (idx === i ? { ...x, condition: e.target.value } : x)))}>
                      <option>Unused Sealed</option>
                      <option>Discharged Leftover</option>
                    </select>
                  </td>
                  <td>{r.rate.toFixed(2)}</td>
                  <td><b>{(Number(r.returnQty || 0) * Number(r.rate || 0)).toFixed(2)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="erp-table-summary-right">
          <span>Total Credit Value: <b className="erp-green-amt">₹ {refundVal.toFixed(2)}</b></span>
        </div>
      </div>
    </div>
  );
}

export function IpItemConsumptionView({ medicines = [], onConsumeStock, onBack, onNotify }) {
  const [ward, setWard] = useState("ICU");
  const [medName, setMedName] = useState("");
  const [qty, setQty] = useState("5");
  const [logs, setLogs] = useState([
    { id: "CON-101", ward: "ICU", med: "Paracetamol 650mg", batch: "PARA650-0524", qty: 12, date: "16/05/2026", nurse: "Nurse Kavitha" },
    { id: "CON-102", ward: "OT", med: "Amoxicillin 500mg", batch: "AMX500-0424", qty: 8, date: "16/05/2026", nurse: "Nurse Divya" }
  ]);

  const handleRecord = (e) => {
    e.preventDefault();
    const med = medicines.find((m) => m.name.toLowerCase() === medName.trim().toLowerCase());
    const q = Math.max(1, Number(qty || 1));
    if (med) onConsumeStock?.(med.id, -q);
    setLogs((o) => [
      { id: `CON-${101 + o.length}`, ward, med: med?.name || medName, batch: med?.batch || "IP-01", qty: q, date: "16/05/2026", nurse: "Ward Staff" },
      ...o
    ]);
    setMedName("");
    onNotify?.(`Recorded ward consumption for ${ward}`);
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Item Consumption"
        onBack={onBack}
        title="Ward Item Consumption"
        rightActions={
          <ReportExportButtons
            onExcel={() => exportToCsv("ward-consumption.csv", ["ID", "Ward", "Medicine", "Batch", "Qty", "Date", "Staff"], logs.map((l) => [l.id, l.ward, l.med, l.batch, l.qty, l.date, l.nurse]))}
            onPdf={() => window.print()}
            onRefresh={() => onNotify?.("Consumption ledger refreshed")}
          />
        }
      />

      <form className="erp-card op-inline-form" onSubmit={handleRecord}>
        <select value={ward} onChange={(e) => setWard(e.target.value)}>
          <option>ICU</option><option>OT</option><option>CCU</option><option>General Ward</option>
        </select>
        <input list="ip-hub-meds" value={medName} onChange={(e) => setMedName(e.target.value)} placeholder="Select consumed item..." required />
        <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Qty" required />
        <button type="submit" className="erp-btn-primary">Record Consumption</button>
      </form>

      <div className="erp-card">
        <h4 className="erp-sec-title">Ward Consumption Ledger</h4>
        <div className="table-wrap">
          <table className="erp-table">
            <thead><tr><th>Ref ID</th><th>Ward / Dept</th><th>Medicine</th><th>Batch</th><th>Consumed Qty</th><th>Date</th><th>Recorded By</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td><b>{l.id}</b></td><td><b>{l.ward}</b></td><td>{l.med}</td><td>{l.batch}</td><td><span className="qty-chip">{l.qty}</span></td><td>{l.date}</td><td>{l.nurse}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function IpScheduleDrugReportsView({ onBack, onNotify }) {
  const [schedFilter, setSchedFilter] = useState("All");
  const rows = [
    { id: "SCH-901", schedule: "Schedule H1", med: "Amoxicillin 500mg", batch: "AMX500-0424", patient: "Ramesh Kumar (IP-12345)", doctor: "Dr. Prasanth", ward: "ICU Bed 04", qty: 10, bal: 35, date: "16/05/2026" },
    { id: "SCH-902", schedule: "Schedule H", med: "Cetirizine 10mg", batch: "CET10-0324", patient: "Sita Lakshmi (IP-12346)", doctor: "Dr. Karthick", ward: "General Ward", qty: 6, bal: 8, date: "16/05/2026" },
    { id: "SCH-903", schedule: "Schedule X", med: "Morphine Sulphate 10mg", batch: "MOR-8812", patient: "Arun Prakash (IP-12347)", doctor: "Dr. Faizul", ward: "OT Theater 1", qty: 2, bal: 18, date: "15/05/2026" }
  ].filter((r) => schedFilter === "All" || r.schedule === schedFilter);

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Schedule Drug Reports"
        onBack={onBack}
        title="Schedule Drug Reports (H / H1 / X)"
        rightActions={
          <ReportExportButtons
            onExcel={() => exportToCsv("schedule-drug-register.csv", ["Reg ID", "Schedule", "Medicine", "Batch", "Patient", "Doctor", "Ward", "Dispensed", "Balance", "Date"], rows.map((r) => [r.id, r.schedule, r.med, r.batch, r.patient, r.doctor, r.ward, r.qty, r.bal, r.date]))}
            onPdf={() => window.print()}
            onRefresh={() => onNotify?.("Schedule drug register refreshed")}
          />
        }
      />

      <KpiStrip
        items={[
          { label: "Schedule H Entries", value: 14, tone: "blue", icon: ShieldAlert },
          { label: "Schedule H1 Antibiotics", value: 9, tone: "amber", icon: Package },
          { label: "Schedule X Narcotics", value: 3, tone: "pink", icon: AlertTriangle },
          { label: "Verified Prescriptions", value: "100%", tone: "green", icon: Boxes },
          { label: "Audit Period", value: "May 2026", tone: "teal", icon: Calendar }
        ]}
      />

      <div className="erp-card">
        <div className="op-subview-head">
          <div className="op-cat-pills">
            {["All", "Schedule H", "Schedule H1", "Schedule X"].map((s) => (
              <button key={s} type="button" className={`op-cat-btn ${schedFilter === s ? "active" : ""}`} onClick={() => setSchedFilter(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr><th>Reg ID</th><th>Schedule Class</th><th>Medicine</th><th>Batch</th><th>IP Patient &amp; UHID</th><th>Doctor</th><th>Ward</th><th>Dispensed</th><th>Stock Balance</th><th>Date</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.id}</b></td>
                  <td><span className={`pill ${r.schedule === "Schedule X" ? "red" : r.schedule === "Schedule H1" ? "amber" : "blue"}`}>{r.schedule}</span></td>
                  <td><b>{r.med}</b></td>
                  <td>{r.batch}</td>
                  <td>{r.patient}</td>
                  <td>{r.doctor}</td>
                  <td>{r.ward}</td>
                  <td><b>{r.qty}</b></td>
                  <td><span className="qty-chip">{r.bal}</span></td>
                  <td>{r.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function IpDepartmentReportsView({ reportTitle, reportKind, onBack, onNotify }) {
  const [wardFilter, setWardFilter] = useState("All Wards");
  const isPatient = reportKind.startsWith("patient");

  const rows = [
    { ref: "IND-501", party: isPatient ? "Ramesh Kumar (IP-12345)" : "ICU Ward", med: "Ceftriaxone 1g Inj", batch: "CEF-902", qty: 20, val: 2400, date: "16/05/2026", status: "Completed" },
    { ref: "IND-502", party: isPatient ? "Sita Lakshmi (IP-12346)" : "OT Theater", med: "Paracetamol 650mg", batch: "PARA650-0524", qty: 40, val: 600, date: "16/05/2026", status: "Issued" },
    { ref: "IND-503", party: isPatient ? "Arun Prakash (IP-12347)" : "CCU Ward", med: "Pantoprazole 40mg", batch: "PAN-401", qty: 15, val: 427.5, date: "15/05/2026", status: "Received" }
  ].filter((r) => wardFilter === "All Wards" || r.party.includes(wardFilter));

  return (
    <div className="erp-page">
      <ModHeader
        backLabel={`Back to ${reportTitle}`}
        onBack={onBack}
        title={reportTitle}
        rightActions={
          <ReportExportButtons
            onExcel={() => exportToCsv(`${reportKind}.csv`, ["Ref ID", isPatient ? "Patient" : "Ward", "Medicine", "Batch", "Qty", "Value", "Date", "Status"], rows.map((r) => [r.ref, r.party, r.med, r.batch, r.qty, r.val, r.date, r.status]))}
            onPdf={() => window.print()}
            onRefresh={() => onNotify?.(`${reportTitle} refreshed`)}
          />
        }
      />

      <div className="erp-card">
        <div className="op-subview-head">
          <h4 className="erp-sec-title" style={{ margin: 0 }}>{reportTitle} Summary</h4>
          <div className="erp-filter-btns">
            <select className="po-soft-input" style={{ width: 170, height: 34 }} value={wardFilter} onChange={(e) => setWardFilter(e.target.value)}>
              <option>All Wards</option><option>ICU</option><option>OT</option><option>CCU</option>
            </select>
            <button type="button" className="erp-btn-outline" onClick={() => setWardFilter("All Wards")}><RotateCcw size={13} /> Reset</button>
          </div>
        </div>

        <KpiStrip
          items={[
            { label: "Total Records", value: rows.length, tone: "blue", icon: ClipboardList },
            { label: "Total Quantity", value: rows.reduce((s, r) => s + r.qty, 0), tone: "green", icon: Boxes },
            { label: "Total Value (₹)", value: `₹ ${rows.reduce((s, r) => s + r.val, 0).toFixed(2)}`, tone: "amber", icon: Package }
          ]}
        />

        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table className="erp-table">
            <thead>
              <tr><th>Ref No</th><th>{isPatient ? "IP Patient & UHID" : "Department / Ward"}</th><th>Medicine</th><th>Batch</th><th>Qty</th><th>Value (₹)</th><th>Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.ref}>
                  <td><b>{r.ref}</b></td>
                  <td><b>{r.party}</b></td>
                  <td>{r.med}</td>
                  <td>{r.batch}</td>
                  <td><span className="qty-chip">{r.qty}</span></td>
                  <td><b>₹ {r.val.toFixed(2)}</b></td>
                  <td>{r.date}</td>
                  <td><span className="pill green">{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const INITIAL_IP_PO_ITEMS = [
  { code: "ITM001", name: "Surgical Gloves", uom: "Box", qty: 100, price: 250, discount: 5, tax: 12 },
  { code: "ITM002", name: "Face Mask", uom: "Box", qty: 200, price: 120, discount: 0, tax: 12 }
];

function computeIpLineAmt(r) {
  const base = Number(r.qty || 0) * Number(r.price || 0);
  const afterDisc = base * (1 - Number(r.discount || 0) / 100);
  return afterDisc * (1 + Number(r.tax || 0) / 100);
}

export function IpPurchaseOrderView({
  medicines = [],
  purchasesCount = 0,
  onSaveOrder,
  onCancel,
  onNotify
}) {
  const now = new Date();
  const nowDateStr = `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()}`;
  const nowTimeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

  const [poNo, setPoNo] = useState(`PO/2026/${String(125 + purchasesCount).padStart(5, "0")}`);
  const [poDate, setPoDate] = useState("2026-05-16");
  const [supplier, setSupplier] = useState("Apollo Hospitals Pvt. Ltd.");
  const [buyerName, setBuyerName] = useState("Ramesh Kumar");
  const [deliveryDate, setDeliveryDate] = useState("2026-05-26");
  const [paymentTerms, setPaymentTerms] = useState("30 Days Credit");
  const [remarks, setRemarks] = useState("Based on sale requirements.");

  const [items, setItems] = useState(INITIAL_IP_PO_ITEMS);
  const [editingRow, setEditingRow] = useState(null);

  const [reqDate, setReqDate] = useState("2026-05-16");
  const [approvalStatus, setApprovalStatus] = useState("Approved");
  const [approvedBy, setApprovedBy] = useState("Ramesh Kumar");
  const [approvalDate, setApprovalDate] = useState("2026-05-26");
  const [approvalRemarks, setApprovalRemarks] = useState("Based on sale requirements.");

  const totalAmount = useMemo(
    () => items.reduce((s, r) => s + computeIpLineAmt(r), 0),
    [items]
  );

  const updateRow = (idx, key, val) => {
    setItems((old) =>
      old.map((row, i) => {
        if (i !== idx) return row;
        if (key === "name") {
          const med = medicines.find((m) => m.name.toLowerCase() === val.trim().toLowerCase());
          return {
            ...row,
            name: val,
            code: med ? `ITM${String(med.id).padStart(3, "0")}` : row.code,
            price: med?.purchase ? Number(med.purchase) : row.price,
            uom: med?.type || row.uom
          };
        }
        return { ...row, [key]: val };
      })
    );
  };

  const handleSave = (statusOverride) => {
    const valid = items.filter((it) => it.name.trim() && Number(it.qty) > 0);
    if (valid.length === 0) {
      onNotify?.("Add at least one item with quantity");
      return;
    }
    const first = valid[0];
    const sumQty = valid.reduce((s, it) => s + Number(it.qty || 0), 0);
    const [yy, mm, dd] = poDate.split("-");
    const formattedDate = dd && mm && yy ? `${dd}/${mm}/${yy}` : nowDateStr;

    onSaveOrder?.({
      id: poNo,
      pharmacyType: "IP Pharmacy",
      supplier,
      buyerName,
      medicine: valid.length > 1 ? `${first.name} (+${valid.length - 1} more)` : first.name,
      medicineType: first.uom || "Box",
      batch: "IP-PO",
      qty: sumQty,
      date: formattedDate,
      time: nowTimeStr,
      expiry: deliveryDate.split("-").reverse().join("/") || "-",
      items: valid.length,
      total: Number(totalAmount.toFixed(2)),
      amount: Number(totalAmount.toFixed(2)),
      paymentTerms,
      remarks,
      approvalRemarks,
      approvedBy,
      status: statusOverride || (approvalStatus === "Approved" ? "Received" : "Pending"),
      lineItems: valid
    });
  };

  return (
    <div className="op-inv-hub">
      <div className="op-inv-top-row">
        <h2>Purchase</h2>
        <div className="op-inv-meta">
          <span><Calendar size={15} /> {nowDateStr}</span>
          <span><Clock size={15} /> {nowTimeStr}</span>
        </div>
      </div>

      {/* Card 1: Purchase Order (Based on Sales) */}
      <section className="panel glossy-card ip-po-card">
        <div className="ip-po-head">
          <h3>Purchase</h3>
          <span className="ip-po-sublink">Purchase Order (Based on Sales)</span>
        </div>

        <div className="erp-fields-6">
          <label>
            <span>PO No<em>*</em></span>
            <input value={poNo} onChange={(e) => setPoNo(e.target.value)} />
          </label>
          <label>
            <span>PO Date<em>*</em></span>
            <input type="date" value={poDate} onChange={(e) => setPoDate(e.target.value)} />
          </label>
          <label>
            <span>Supplier<em>*</em></span>
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)}>
              <option>Apollo Hospitals Pvt. Ltd.</option>
              <option>Med plus Distributor</option>
              <option>Apollo Distributor</option>
              <option>Thulasi Distributor</option>
              <option>Medico Labs</option>
            </select>
          </label>
          <label>
            <span>Buyer Name<em>*</em></span>
            <input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} />
          </label>
          <label>
            <span>Delivery Date<em>*</em></span>
            <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
          </label>
          <label>
            <span>Payment Terms<em>*</em></span>
            <select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)}>
              <option>30 Days Credit</option>
              <option>15 Days Credit</option>
              <option>On Delivery</option>
              <option>Advance</option>
            </select>
          </label>
        </div>

        <div className="ip-po-items-head">
          <span className="ip-po-sublink">Item Details</span>
          <button
            type="button"
            className="btn blue-soft-btn op-mini-btn"
            onClick={() => {
              const nextIdx = items.length;
              setItems((old) => [
                ...old,
                { code: `ITM00${nextIdx + 1}`, name: "", uom: "Box", qty: 10, price: 100, discount: 0, tax: 12 }
              ]);
              setEditingRow(nextIdx);
            }}
          >
            <Plus size={13} /> Add Item
          </button>
        </div>

        <div className="table-wrap ip-po-table-box">
          <table className="erp-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Item Code</th>
                <th>Item Name</th>
                <th>UOM</th>
                <th>Quantity</th>
                <th>Unit Price (₹)</th>
                <th>Discount</th>
                <th>Tax (%)</th>
                <th>Amount (₹)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r, idx) => {
                const isEdit = editingRow === idx;
                return (
                  <tr key={`${r.code}-${idx}`}>
                    <td>{idx + 1}</td>
                    <td>
                      {isEdit ? (
                        <input className="erp-cell-inp sm" value={r.code} onChange={(e) => updateRow(idx, "code", e.target.value)} />
                      ) : (
                        r.code
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <input list="ip-po-meds" className="erp-cell-inp lg" value={r.name} onChange={(e) => updateRow(idx, "name", e.target.value)} placeholder="Item name" />
                      ) : (
                        <b>{r.name || "Select Item"}</b>
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <select className="erp-cell-inp sm" value={r.uom} onChange={(e) => updateRow(idx, "uom", e.target.value)}>
                          <option>Box</option><option>Strip</option><option>Bottle</option><option>Unit</option>
                        </select>
                      ) : (
                        r.uom
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <input type="number" min="1" className="erp-cell-inp xs" value={r.qty} onChange={(e) => updateRow(idx, "qty", e.target.value)} />
                      ) : (
                        r.qty
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <input type="number" min="0" step="0.01" className="erp-cell-inp sm" value={r.price} onChange={(e) => updateRow(idx, "price", e.target.value)} />
                      ) : (
                        Number(r.price || 0).toFixed(2)
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <input type="number" min="0" step="0.5" className="erp-cell-inp xs" value={r.discount} onChange={(e) => updateRow(idx, "discount", e.target.value)} />
                      ) : (
                        Number(r.discount || 0).toFixed(2)
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <input type="number" min="0" className="erp-cell-inp xs" value={r.tax} onChange={(e) => updateRow(idx, "tax", e.target.value)} />
                      ) : (
                        r.tax
                      )}
                    </td>
                    <td><b>{computeIpLineAmt(r).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b></td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title={isEdit ? "Done" : "Edit item"}
                          onClick={() => setEditingRow(isEdit ? null : idx)}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn red-action"
                          title="Delete item"
                          onClick={() => items.length > 1 && setItems((o) => o.filter((_, i) => i !== idx))}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <datalist id="ip-po-meds">
            {medicines.map((m) => (
              <option key={m.id} value={m.name} />
            ))}
          </datalist>
        </div>

        <div className="ip-po-bottom-row">
          <div className="ip-po-remarks-col">
            <span className="ip-po-lbl">Remarks</span>
            <textarea
              className="erp-notes-area"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Based on sale requirements."
            />
          </div>

          <div className="ip-po-right-actions">
            <div className="ip-po-total-display">
              <span>Total Amount (₹)</span>
              <strong>{totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            </div>
            <div className="ip-po-btn-pair">
              <button type="button" className="erp-btn-outline" onClick={onCancel}>Cancel</button>
              <button type="button" className="erp-btn-primary" onClick={() => handleSave("Pending")}>Save</button>
            </div>
          </div>
        </div>
      </section>

      {/* Card 2: Purchase Approve */}
      <section className="panel glossy-card ip-po-card">
        <div className="ip-po-head">
          <h3>Purchase Approve</h3>
        </div>

        <div className="erp-fields-5">
          <label>
            <span>PO No<em>*</em></span>
            <input value={poNo} readOnly />
          </label>
          <label>
            <span>Requested By<em>*</em></span>
            <input type="date" value={reqDate} onChange={(e) => setReqDate(e.target.value)} />
          </label>
          <label>
            <span>Approval Status<em>*</em></span>
            <select
              value={approvalStatus}
              onChange={(e) => setApprovalStatus(e.target.value)}
              style={{ color: approvalStatus === "Approved" ? "#16a34a" : approvalStatus === "Rejected" ? "#dc2626" : "#d97706", fontWeight: 700 }}
            >
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
          </label>
          <label>
            <span>Approved By<em>*</em></span>
            <input value={approvedBy} onChange={(e) => setApprovedBy(e.target.value)} />
          </label>
          <label>
            <span>Approval Date<em>*</em></span>
            <input type="date" value={approvalDate} onChange={(e) => setApprovalDate(e.target.value)} />
          </label>
        </div>

        <div className="ip-po-approve-bottom">
          <textarea
            className="erp-notes-area"
            value={approvalRemarks}
            onChange={(e) => setApprovalRemarks(e.target.value)}
            placeholder="Based on sale requirements."
          />
          <div className="ip-po-btn-pair">
            <button type="button" className="erp-btn-outline" onClick={onCancel}>Cancel</button>
            <button
              type="button"
              className="erp-btn-green"
              onClick={() => handleSave(approvalStatus === "Approved" ? "Received" : "Pending")}
            >
              Approve
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
