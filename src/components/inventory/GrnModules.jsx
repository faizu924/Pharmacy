import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Download,
  Eye,
  FileBarChart2,
  Package,
  PieChart,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Trash2,
  XCircle
} from "lucide-react";
import {
  AttachmentsBox,
  DonutChartCard,
  KpiStrip,
  ModHeader,
  NotesBox,
  exportToCsv
} from "./InventoryShared";

const DEFAULT_GRN_ITEMS = [
  {
    selected: true,
    name: "Paracetamol 650 mg Tab",
    batch: "B24051601",
    mfg: "05 / 2026",
    exp: "04 / 2028",
    pack: "10*10",
    qtyOrd: 100,
    qtyRec: 100,
    freeQty: 10,
    rate: 10.5,
    discount: 0,
    gst: 5,
    ucp: 10.5,
    mrp: 14.5,
    unit: "Strip"
  },
  {
    selected: true,
    name: "Amoxicillin 500 mg Tab",
    batch: "B24051602",
    mfg: "05 / 2026",
    exp: "04 / 2028",
    pack: "10*10",
    qtyOrd: 50,
    qtyRec: 50,
    freeQty: 5,
    rate: 16.0,
    discount: 0,
    gst: 5,
    ucp: 16.0,
    mrp: 22.5,
    unit: "Strip"
  },
  {
    selected: true,
    name: "Pantoprazole 40 mg Tab",
    batch: "B24051603",
    mfg: "05 / 2026",
    exp: "04 / 2028",
    pack: "10*10",
    qtyOrd: 30,
    qtyRec: 30,
    freeQty: 0,
    rate: 19.5,
    discount: 0,
    gst: 5,
    ucp: 19.5,
    mrp: 28.5,
    unit: "Strip"
  }
];

function computeLineAmount(row) {
  const base = Number(row.qtyRec || 0) * Number(row.rate || 0);
  const disc = base * (Number(row.discount || 0) / 100);
  return Math.max(0, base - disc);
}

export function GrnCreateView({ grnList, onSaveGrn, onBack, onNotify }) {
  const [form, setForm] = useState({
    grnNo: `GRN / 2026 / ${String(125 + grnList.length).padStart(6, "0")}`,
    grnDate: "16/05/2026",
    poNo: "PO/ 2024/ 000087",
    supplier: "Apollo Hospitals Pvt. Ltd",
    invoiceNo: "INV/4589/24",
    invoiceDate: "2026-05-16",
    supplyType: "Local",
    paymentTerms: "30 Days Credit",
    challanNo: "DC / 4589 / 24",
    warehouse: "Main Store",
    department: "OP Pharmacy",
    location: "Shelf A - Row 03",
    receivedBy: "Ramesh Kumar",
    checkedBy: "Sathis Kumar",
    remarks: "Received in good condition",
    payMode: "Credit"
  });
  const [items, setItems] = useState(DEFAULT_GRN_ITEMS);
  const [files, setFiles] = useState([
    { name: "Invoice - 4589.pdf", size: "245 KB" },
    { name: "Challan - 4589.jpg", size: "180 KB" }
  ]);
  const [notes, setNotes] = useState("");

  const totalAmount = useMemo(
    () => items.reduce((s, r) => s + computeLineAmount(r), 0),
    [items]
  );

  const updateItem = (idx, key, val) =>
    setItems((old) => old.map((r, i) => (i === idx ? { ...r, [key]: val } : r)));

  const handleSave = () => {
    const valid = items.filter((i) => i.name.trim() && Number(i.qtyRec) > 0);
    if (valid.length === 0) {
      onNotify?.("Please add at least one received item");
      return;
    }
    const newGrn = {
      id: form.grnNo,
      date: form.grnDate,
      poNo: form.poNo,
      supplier: form.supplier,
      store: form.warehouse,
      department: form.department,
      totalItems: valid.length,
      totalQty: valid.reduce((s, r) => s + Number(r.qtyRec || 0), 0),
      totalAmount: Number(totalAmount.toFixed(2)),
      status: "Pending Approval",
      receivedBy: form.receivedBy,
      checkedBy: form.checkedBy,
      invoiceNo: form.invoiceNo,
      challanNo: form.challanNo,
      supplyType: form.supplyType,
      paymentTerms: form.paymentTerms,
      location: form.location,
      remarks: form.remarks,
      items: valid
    };
    onSaveGrn(newGrn);
    onBack();
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to GRN"
        onBack={onBack}
        title="GRN ( Goods Receipt Note )"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}>
              <XCircle size={14} /> Cancel
            </button>
            <button type="button" className="erp-btn-primary" onClick={handleSave}>
              <Save size={14} /> Save GRN
            </button>
          </>
        }
      />

      <div className="erp-grid-2">
        <div className="erp-card">
          <h4 className="erp-sec-title">GRN Details</h4>
          <div className="erp-fields-3">
            <label>
              <span>GRN No<em>*</em></span>
              <input value={form.grnNo} onChange={(e) => setForm({ ...form, grnNo: e.target.value })} />
            </label>
            <label>
              <span>GRN Date<em>*</em></span>
              <input value={form.grnDate} onChange={(e) => setForm({ ...form, grnDate: e.target.value })} />
            </label>
            <label>
              <span>PO No<em>*</em></span>
              <select value={form.poNo} onChange={(e) => setForm({ ...form, poNo: e.target.value })}>
                <option>PO/ 2024/ 000087</option>
                <option>PO/ 2026/ 000088</option>
                <option>PO/ 2026/ 000089</option>
              </select>
            </label>
            <label>
              <span>Supplier<em>*</em></span>
              <select value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })}>
                <option>Apollo Hospitals Pvt. Ltd</option>
                <option>Medplus Distributor</option>
                <option>Sun Pharma Laboratories Ltd.</option>
                <option>Cipla Ltd.</option>
              </select>
            </label>
            <label>
              <span>Invoice No<em>*</em></span>
              <input value={form.invoiceNo} onChange={(e) => setForm({ ...form, invoiceNo: e.target.value })} />
            </label>
            <label>
              <span>Invoice Date<em>*</em></span>
              <input type="date" value={form.invoiceDate} onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })} />
            </label>
            <div className="erp-radio-field">
              <span>Supply Type</span>
              <div className="erp-radios">
                {["Local", "Import"].map((t) => (
                  <label key={t} className="erp-radio-opt">
                    <input type="radio" checked={form.supplyType === t} onChange={() => setForm({ ...form, supplyType: t })} />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            </div>
            <label>
              <span>Payment Terms<em>*</em></span>
              <select value={form.paymentTerms} onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })}>
                <option>30 Days Credit</option>
                <option>15 Days Credit</option>
                <option>On Delivery</option>
              </select>
            </label>
            <label>
              <span>Delivery Challan No<em>*</em></span>
              <input value={form.challanNo} onChange={(e) => setForm({ ...form, challanNo: e.target.value })} />
            </label>
          </div>
        </div>

        <div className="erp-card">
          <h4 className="erp-sec-title">Store &amp; Inspection Details</h4>
          <div className="erp-fields-3">
            <label>
              <span>Warehouse / Store<em>*</em></span>
              <select value={form.warehouse} onChange={(e) => setForm({ ...form, warehouse: e.target.value })}>
                <option>Main Store</option>
                <option>OP Pharmacy Store</option>
                <option>Central Store</option>
              </select>
            </label>
            <label>
              <span>Department (Receive To)<em>*</em></span>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                <option>OP Pharmacy</option>
                <option>IP Pharmacy</option>
                <option>Emergency Store</option>
              </select>
            </label>
            <label>
              <span>Location</span>
              <select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>
                <option>Shelf A - Row 03</option>
                <option>Shelf B - Row 01</option>
                <option>Cold Storage C-1</option>
              </select>
            </label>
            <label>
              <span>Received By<em>*</em></span>
              <select value={form.receivedBy} onChange={(e) => setForm({ ...form, receivedBy: e.target.value })}>
                <option>Ramesh Kumar</option>
                <option>Sathis Kumar</option>
                <option>Priya Krishnan</option>
              </select>
            </label>
            <label>
              <span>Checked By<em>*</em></span>
              <input value={form.checkedBy} onChange={(e) => setForm({ ...form, checkedBy: e.target.value })} />
            </label>
            <label>
              <span>Remarks</span>
              <input value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} />
            </label>
            <div className="erp-radio-field">
              <span>Payment Type</span>
              <div className="erp-radios">
                {["Credit", "Cash"].map((t) => (
                  <label key={t} className="erp-radio-opt">
                    <input type="radio" checked={form.payMode === t} onChange={() => setForm({ ...form, payMode: t })} />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Item Received</h4>
          <button
            type="button"
            className="btn blue-soft-btn op-mini-btn"
            onClick={() =>
              setItems((old) => [
                ...old,
                {
                  selected: true,
                  name: "",
                  batch: "B24051609",
                  mfg: "05 / 2026",
                  exp: "05 / 2028",
                  pack: "10*10",
                  qtyOrd: 10,
                  qtyRec: 10,
                  freeQty: 0,
                  rate: 15,
                  discount: 0,
                  gst: 5,
                  ucp: 15,
                  mrp: 20,
                  unit: "Strip"
                }
              ])
            }
          >
            <Plus size={13} /> Add Row
          </button>
        </div>

        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr>
                <th></th>
                <th>S. No.</th>
                <th>Item Description</th>
                <th>Batch No*</th>
                <th>Mfg Date</th>
                <th>Exp Date*</th>
                <th>Pack Size</th>
                <th>Qty Ord</th>
                <th>Qty Received*</th>
                <th>Free Qty*</th>
                <th>Rate (₹)</th>
                <th>Discount</th>
                <th>GST</th>
                <th>UCP (₹)</th>
                <th>MRP (₹)</th>
                <th>Unit</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      type="checkbox"
                      checked={r.selected}
                      onChange={(e) => updateItem(idx, "selected", e.target.checked)}
                    />
                  </td>
                  <td>{idx + 1}</td>
                  <td>
                    <input
                      className="erp-cell-inp lg"
                      list="op-inv-meds"
                      value={r.name}
                      onChange={(e) => updateItem(idx, "name", e.target.value)}
                      placeholder="Item description"
                    />
                  </td>
                  <td><input className="erp-cell-inp md" value={r.batch} onChange={(e) => updateItem(idx, "batch", e.target.value)} /></td>
                  <td><input className="erp-cell-inp sm" value={r.mfg} onChange={(e) => updateItem(idx, "mfg", e.target.value)} /></td>
                  <td><input className="erp-cell-inp sm" value={r.exp} onChange={(e) => updateItem(idx, "exp", e.target.value)} /></td>
                  <td><input className="erp-cell-inp xs" value={r.pack} onChange={(e) => updateItem(idx, "pack", e.target.value)} /></td>
                  <td><input className="erp-cell-inp xs" type="number" value={r.qtyOrd} onChange={(e) => updateItem(idx, "qtyOrd", e.target.value)} /></td>
                  <td><input className="erp-cell-inp xs" type="number" value={r.qtyRec} onChange={(e) => updateItem(idx, "qtyRec", e.target.value)} /></td>
                  <td><input className="erp-cell-inp xs" type="number" value={r.freeQty} onChange={(e) => updateItem(idx, "freeQty", e.target.value)} /></td>
                  <td><input className="erp-cell-inp xs" type="number" step="0.5" value={r.rate} onChange={(e) => updateItem(idx, "rate", e.target.value)} /></td>
                  <td><input className="erp-cell-inp xs" type="number" value={r.discount} onChange={(e) => updateItem(idx, "discount", e.target.value)} /></td>
                  <td><input className="erp-cell-inp xs" type="number" value={r.gst} onChange={(e) => updateItem(idx, "gst", e.target.value)} /></td>
                  <td>{Number(r.ucp).toFixed(2)}</td>
                  <td>{Number(r.mrp).toFixed(2)}</td>
                  <td>
                    <select className="erp-cell-inp sm" value={r.unit} onChange={(e) => updateItem(idx, "unit", e.target.value)}>
                      <option>Strip</option>
                      <option>Box</option>
                      <option>Bottle</option>
                    </select>
                  </td>
                  <td><b>{computeLineAmount(r).toFixed(2)}</b></td>
                  <td>
                    <div className="actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Duplicate row"
                        onClick={() => setItems((old) => [...old, { ...r }])}
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn red-action"
                        title="Remove"
                        onClick={() => items.length > 1 && setItems((old) => old.filter((_, i) => i !== idx))}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="erp-table-summary-right">
          <span>Total Items : <b>{items.length}</b></span>
          <span>Total Amount (₹) <b className="erp-green-amt">{totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</b></span>
        </div>
      </div>

      <div className="erp-grid-2">
        <AttachmentsBox
          files={files}
          onAddFiles={(picked) => setFiles((old) => [...old, ...picked])}
          onRemoveFile={(idx) => setFiles((old) => old.filter((_, i) => i !== idx))}
        />
        <NotesBox value={notes} onChange={setNotes} />
      </div>
    </div>
  );
}

export function GrnApprovalView({ grnList, onApproveGrn, onBack }) {
  const pendingOrFirst = grnList.find((g) => g.status === "Pending Approval") || grnList[0];
  const [selectedGrnId, setSelectedGrnId] = useState(pendingOrFirst?.id);
  const currentGrn = grnList.find((g) => g.id === selectedGrnId) || pendingOrFirst;
  const [isModifying, setIsModifying] = useState(false);
  const [items, setItems] = useState(() => currentGrn?.items || DEFAULT_GRN_ITEMS);
  const [approver, setApprover] = useState("Dr. S. Venkatesh");
  const [approvalRemarks, setApprovalRemarks] = useState("");
  const [approvalDate, setApprovalDate] = useState("2026-05-16");
  const [files, setFiles] = useState([
    { name: "Invoice - 4589.pdf", size: "245 KB" },
    { name: "Challan - 4589.jpg", size: "180 KB" }
  ]);
  const [notes, setNotes] = useState("");

  const totalAmount = useMemo(
    () => items.reduce((s, r) => s + computeLineAmount(r), 0),
    [items]
  );

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to GRN Approval / Modification"
        onBack={onBack}
        title="GRN Approval / Modification"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}>
              <XCircle size={14} /> Cancel
            </button>
            <button
              type="button"
              className={`erp-btn-outline ${isModifying ? "active" : ""}`}
              onClick={() => setIsModifying((m) => !m)}
            >
              {isModifying ? "Done Editing" : "Modify"}
            </button>
            <button
              type="button"
              className="erp-btn-primary"
              onClick={() => onApproveGrn(currentGrn?.id, items, approver, approvalRemarks)}
            >
              <CheckCircle2 size={14} /> Approve GRN
            </button>
          </>
        }
      />

      <div className="erp-grid-2">
        <div className="erp-card">
          <h4 className="erp-sec-title">GRN Information</h4>
          <div className="erp-fields-3">
            <label>
              <span>Select GRN No<em>*</em></span>
              <select
                value={selectedGrnId}
                onChange={(e) => {
                  const found = grnList.find((g) => g.id === e.target.value);
                  setSelectedGrnId(e.target.value);
                  setItems(found?.items || DEFAULT_GRN_ITEMS);
                }}
              >
                {grnList.map((g) => (
                  <option key={g.id} value={g.id}>{g.id}</option>
                ))}
              </select>
            </label>
            <label><span>GRN Date<em>*</em></span><input readOnly value={currentGrn?.date || "16/05/2026"} /></label>
            <label><span>PO No<em>*</em></span><input readOnly value={currentGrn?.poNo || "PO/2026/000087"} /></label>
            <label><span>Supplier<em>*</em></span><input readOnly value={currentGrn?.supplier || "Apollo Hospitals Pvt. Ltd"} /></label>
            <label><span>Invoice No<em>*</em></span><input readOnly value={currentGrn?.invoiceNo || "INV/4589/24"} /></label>
            <label><span>Payment Terms<em>*</em></span><input readOnly value={currentGrn?.paymentTerms || "30 Days Credit"} /></label>
          </div>
        </div>

        <div className="erp-card">
          <h4 className="erp-sec-title">GRN Details</h4>
          <div className="erp-fields-3">
            <label><span>Warehouse / Store<em>*</em></span><input readOnly value={currentGrn?.store || "Main Store"} /></label>
            <label><span>Department (Receive To)<em>*</em></span><input readOnly value={currentGrn?.department || "OP Pharmacy"} /></label>
            <label><span>PR Location</span><input readOnly value={currentGrn?.location || "Shelf A - Row 03"} /></label>
            <label><span>Received By<em>*</em></span><input readOnly value={currentGrn?.receivedBy || "Ramesh Kumar"} /></label>
            <label><span>Checked By<em>*</em></span><input readOnly value={currentGrn?.checkedBy || "Sathis Kumar"} /></label>
            <label><span>Remarks</span><input readOnly value={currentGrn?.remarks || "Received in good condition"} /></label>
          </div>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Item Received {isModifying && <small className="erp-mod-badge">Editing Mode</small>}</h4>
        </div>
        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr>
                <th></th>
                <th>S. No.</th>
                <th>Item Description</th>
                <th>Batch No</th>
                <th>Mfg Date</th>
                <th>Exp Date</th>
                <th>Pack Size</th>
                <th>Qty Ord</th>
                <th>Qty Received*</th>
                <th>Free Qty*</th>
                <th>Rate (₹)</th>
                <th>MRP (₹)</th>
                <th>Unit</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r, idx) => (
                <tr key={idx}>
                  <td><input type="checkbox" checked={r.selected} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, selected: e.target.checked } : x)))} /></td>
                  <td>{idx + 1}</td>
                  <td><b>{r.name}</b></td>
                  <td>{r.batch}</td>
                  <td>{r.mfg}</td>
                  <td>{r.exp}</td>
                  <td>{r.pack}</td>
                  <td>{r.qtyOrd}</td>
                  <td>
                    {isModifying ? (
                      <input
                        type="number"
                        className="erp-cell-inp xs"
                        value={r.qtyRec}
                        onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, qtyRec: e.target.value } : x)))}
                      />
                    ) : (
                      r.qtyRec
                    )}
                  </td>
                  <td>{r.freeQty}</td>
                  <td>
                    {isModifying ? (
                      <input
                        type="number"
                        step="0.5"
                        className="erp-cell-inp xs"
                        value={r.rate}
                        onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, rate: e.target.value } : x)))}
                      />
                    ) : (
                      Number(r.rate).toFixed(2)
                    )}
                  </td>
                  <td>{Number(r.mrp).toFixed(2)}</td>
                  <td>{r.unit}</td>
                  <td><b>{computeLineAmount(r).toFixed(2)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="erp-table-summary-right">
          <span>Total Items : <b>{items.length}</b></span>
          <span>Total Amount (₹) <b className="erp-green-amt">{totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</b></span>
        </div>
      </div>

      <div className="erp-card">
        <h4 className="erp-sec-title">Approval Details</h4>
        <div className="erp-approval-grid">
          <div>
            <span className="erp-lbl-sm">Approval Status</span>
            <div style={{ marginTop: 8 }}>
              <span className={`pill ${currentGrn?.status === "Approved" ? "green" : "amber"}`}>
                {currentGrn?.status || "Pending"}
              </span>
            </div>
          </div>
          <label>
            <span>Remarks (Approver)</span>
            <input
              value={approvalRemarks}
              onChange={(e) => setApprovalRemarks(e.target.value)}
              placeholder="Enter Remarks (optional)"
            />
          </label>
          <label>
            <span>Approved By</span>
            <select value={approver} onChange={(e) => setApprover(e.target.value)}>
              <option>Dr. S. Venkatesh</option>
              <option>Chief Pharmacist Kavitha</option>
              <option>Medical Superintendent</option>
            </select>
          </label>
          <label>
            <span>Approval Date</span>
            <input type="date" value={approvalDate} onChange={(e) => setApprovalDate(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="erp-grid-2">
        <AttachmentsBox
          files={files}
          onAddFiles={(picked) => setFiles((old) => [...old, ...picked])}
          onRemoveFile={(idx) => setFiles((old) => old.filter((_, i) => i !== idx))}
        />
        <NotesBox value={notes} onChange={setNotes} />
      </div>
    </div>
  );
}

export function GrnStatusReportsView({ grnList, onBack, onOpenNewGrn, onNotify }) {
  const [statusTab, setStatusTab] = useState("GRN List");
  const [filterGrn, setFilterGrn] = useState("");
  const [filterSupplier, setFilterSupplier] = useState("");
  const [filterStore, setFilterStore] = useState("All Stores");
  const [filterStatus, setFilterStatus] = useState("All Status");
  const [filterType, setFilterType] = useState("All");
  const [filterPo, setFilterPo] = useState("");

  const filtered = useMemo(() => {
    return grnList.filter((g) => {
      if (statusTab !== "GRN List" && g.status !== statusTab) return false;
      if (filterGrn && !g.id.toLowerCase().includes(filterGrn.toLowerCase())) return false;
      if (filterSupplier && g.supplier !== filterSupplier) return false;
      if (filterStore !== "All Stores" && g.store !== filterStore) return false;
      if (filterStatus !== "All Status" && g.status !== filterStatus) return false;
      if (filterType !== "All" && g.supplyType !== filterType) return false;
      if (filterPo && !g.poNo.toLowerCase().includes(filterPo.toLowerCase())) return false;
      return true;
    });
  }, [grnList, statusTab, filterGrn, filterSupplier, filterStore, filterStatus, filterType, filterPo]);

  const counts = useMemo(() => {
    const approved = grnList.filter((g) => g.status === "Approved").length;
    const pending = grnList.filter((g) => g.status === "Pending Approval").length;
    const partial = grnList.filter((g) => g.status === "Partially Received").length;
    const rejected = grnList.filter((g) => g.status === "Rejected").length;
    const amt = grnList.reduce((s, g) => s + Number(g.totalAmount || 0), 0);
    return { approved, pending, partial, rejected, amt };
  }, [grnList]);

  const handleExportList = () => {
    exportToCsv(
      "grn-status-report.csv",
      ["GRN No", "GRN Date", "PO No", "Supplier", "Store", "Total Items", "Total Qty", "Total Amount", "Status", "Received By"],
      filtered.map((g) => [g.id, g.date, g.poNo, g.supplier, g.store, g.totalItems, g.totalQty, g.totalAmount, g.status, g.receivedBy])
    );
    onNotify?.("GRN Status report exported to CSV");
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to GRN Status & Reports"
        onBack={onBack}
        title="GRN Status & Reports"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}>
              <XCircle size={14} /> Cancel
            </button>
            <button type="button" className="erp-btn-primary" onClick={onOpenNewGrn}>
              <Plus size={14} /> New GRN
            </button>
          </>
        }
      />

      <KpiStrip
        items={[
          { label: "Total GRNs", value: grnList.length, tone: "blue", icon: Package },
          { label: "Received GRNs", value: counts.approved, tone: "green", icon: CheckCircle2 },
          { label: "Pending Approval", value: counts.pending, tone: "amber", icon: ClipboardCheck },
          { label: "Partially Received", value: counts.partial, tone: "pink", icon: PieChart },
          { label: "Total Amount (₹)", value: counts.amt.toLocaleString("en-IN", { minimumFractionDigits: 2 }), tone: "teal", icon: FileBarChart2 }
        ]}
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">Search &amp; Filter</h4>
        <div className="erp-fields-4">
          <label>
            <span>GRN No</span>
            <input value={filterGrn} onChange={(e) => setFilterGrn(e.target.value)} placeholder="Enter GRN No." />
          </label>
          <label>
            <span>GRN Date Range</span>
            <input readOnly value="01/05/2026 - 31/05/2026" />
          </label>
          <label>
            <span>Supplier</span>
            <select value={filterSupplier} onChange={(e) => setFilterSupplier(e.target.value)}>
              <option value="">Select Supplier</option>
              {Array.from(new Set(grnList.map((g) => g.supplier))).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Warehouse / Store</span>
            <select value={filterStore} onChange={(e) => setFilterStore(e.target.value)}>
              <option>All Stores</option>
              <option>Main Store</option>
              <option>OP Pharmacy</option>
            </select>
          </label>
          <label>
            <span>Status</span>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option>All Status</option>
              <option>Approved</option>
              <option>Pending Approval</option>
              <option>Partially Received</option>
              <option>Rejected</option>
            </select>
          </label>
          <div className="erp-radio-field">
            <span>GRN Type</span>
            <div className="erp-radios">
              {["All", "Local", "Import"].map((t) => (
                <label key={t} className="erp-radio-opt">
                  <input type="radio" checked={filterType === t} onChange={() => setFilterType(t)} />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </div>
          <label>
            <span>PO No.</span>
            <input value={filterPo} onChange={(e) => setFilterPo(e.target.value)} placeholder="Enter PO No." />
          </label>
          <div className="erp-filter-btns">
            <button type="button" className="erp-btn-primary" onClick={() => onNotify?.(`Showing ${filtered.length} matching GRNs`)}>
              <Search size={14} /> Search
            </button>
            <button
              type="button"
              className="erp-btn-outline"
              onClick={() => {
                setFilterGrn("");
                setFilterSupplier("");
                setFilterStore("All Stores");
                setFilterStatus("All Status");
                setFilterType("All");
                setFilterPo("");
                setStatusTab("GRN List");
              }}
            >
              <RotateCcw size={13} /> Clear
            </button>
          </div>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-subtabs-row">
          {["GRN List", "Pending Approval", "Partially Received", "Approved", "Rejected"].map((t) => (
            <button
              key={t}
              type="button"
              className={`erp-subtab ${statusTab === t ? "active" : ""}`}
              onClick={() => setStatusTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>GRN No.</th>
                <th>GRN Date</th>
                <th>PO No.</th>
                <th>Supplier</th>
                <th>Store</th>
                <th>Total Items</th>
                <th>Total Qty</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Received By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((g, idx) => (
                <tr key={g.id}>
                  <td>{idx + 1}</td>
                  <td><b>{g.id}</b></td>
                  <td>{g.date}</td>
                  <td>{g.poNo}</td>
                  <td>{g.supplier}</td>
                  <td>{g.store}</td>
                  <td>{g.totalItems}</td>
                  <td>{g.totalQty}</td>
                  <td><b>{Number(g.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</b></td>
                  <td>
                    <span
                      className={`pill ${
                        g.status === "Approved"
                          ? "green"
                          : g.status === "Rejected"
                          ? "red"
                          : "amber"
                      }`}
                    >
                      {g.status}
                    </span>
                  </td>
                  <td>{g.receivedBy || "—"}</td>
                  <td>
                    <div className="actions">
                      <button type="button" className="icon-btn" title="View" onClick={() => onNotify?.(`${g.id} — ${g.supplier} (${g.status})`)}>
                        <Eye size={13} />
                      </button>
                      <button type="button" className="icon-btn" title="Print" onClick={() => window.print()}>
                        <Printer size={13} />
                      </button>
                      <button type="button" className="icon-btn" title="Export" onClick={handleExportList}>
                        <Download size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-2">
        <div className="erp-card">
          <h4 className="erp-sec-title">Quick Action</h4>
          <div className="erp-quick-actions-grid">
            {[
              { label: "GRN Summary Report", sub: "Overall GRN Summary", tab: "GRN List" },
              { label: "Pending Reports", sub: "GRNs waiting for approval", tab: "Pending Approval" },
              { label: "Partially Received Report", sub: "GRNs with partial qty", tab: "Partially Received" },
              { label: "Supplier Wise Report", sub: "GRN by supplier", export: true },
              { label: "Store Wise Report", sub: "GRN by store", export: true },
              { label: "Date Wise Report", sub: "GRN by date range", export: true }
            ].map((qa, i) => (
              <button
                key={i}
                type="button"
                className="erp-qa-tile"
                onClick={() => (qa.export ? handleExportList() : setStatusTab(qa.tab))}
              >
                <div>
                  <b>{qa.label}</b>
                  <small>{qa.sub}</small>
                </div>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
        </div>

        <DonutChartCard
          title="GRN Status Summary ( Current Month )"
          centerValue={grnList.length}
          centerLabel="Total GRNs"
          segments={[
            { label: "Approved", value: counts.approved, color: "#16a34a" },
            { label: "Pending Approval", value: counts.pending, color: "#f59e0b" },
            { label: "Partially Received", value: counts.partial, color: "#84cc16" },
            { label: "Rejected", value: counts.rejected, color: "#ec4899" }
          ]}
        />
      </div>
    </div>
  );
}
