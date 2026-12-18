import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
  XCircle
} from "lucide-react";
import { AttachmentsBox, ModHeader, NotesBox, exportToCsv } from "./InventoryShared";

const SAMPLE_REQ_ITEMS = [
  {
    name: "Paracetamol 650 mg Tab",
    generic: "Paracetamol",
    batch: "B24051601",
    mfg: "05 / 2026",
    exp: "04 / 2028",
    pack: "10*10",
    qtyOrd: 100,
    qtyRec: 100,
    unit: "Strip",
    mrp: 10.5,
    rate: 10.5
  },
  {
    name: "Amoxicillin 500 mg Tab",
    generic: "Amoxicillin",
    batch: "B24051602",
    mfg: "05 / 2026",
    exp: "04 / 2028",
    pack: "10*10",
    qtyOrd: 50,
    qtyRec: 50,
    unit: "Strip",
    mrp: 22.5,
    rate: 16.5
  },
  {
    name: "Pantoprazole 40 mg Tab",
    generic: "Pantoprazole",
    batch: "B24051603",
    mfg: "05 / 2026",
    exp: "04 / 2028",
    pack: "10*10",
    qtyOrd: 30,
    qtyRec: 30,
    unit: "Strip",
    mrp: 28.5,
    rate: 19.5
  }
];

export function DepartmentIndentView({ onSubmitIndent, onBack, onNotify }) {
  const [approver1, setApprover1] = useState("Main Store");
  const [approver2, setApprover2] = useState("OP Pharmacy");
  const [approvalReq, setApprovalReq] = useState("Yes");
  const [itemSearch, setItemSearch] = useState("");
  const [fromLoc, setFromLoc] = useState("Main Store");
  const [toLoc, setToLoc] = useState("OP Pharmacy");
  const [fromDate, setFromDate] = useState("2026-05-16");
  const [toDate, setToDate] = useState("2026-05-26");
  const [items, setItems] = useState(SAMPLE_REQ_ITEMS);
  const [files, setFiles] = useState([
    { name: "Request_List.xlsx", size: "125 KB" },
    { name: "Usage_Details.pdf", size: "125 KB" }
  ]);
  const [notes, setNotes] = useState("Please approve the indent. Items are required for regular OP pharmacy operation.");

  const filteredItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return q ? items.filter((i) => i.name.toLowerCase().includes(q) || i.generic.toLowerCase().includes(q)) : items;
  }, [items, itemSearch]);

  const totalAmount = useMemo(
    () => items.reduce((s, r) => s + Number(r.qtyOrd || 0) * Number(r.rate || 0), 0),
    [items]
  );

  const handleSubmit = () => {
    onSubmitIndent({
      fromLoc,
      toLoc,
      items,
      totalQty: items.reduce((s, r) => s + Number(r.qtyOrd || 0), 0),
      totalValue: totalAmount
    });
    onNotify?.(`Indent submitted to ${fromLoc}`);
    onBack();
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Department Indent"
        onBack={onBack}
        title="Department Indent"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}><XCircle size={14} /> Cancel</button>
            <button type="button" className="erp-btn-primary" onClick={handleSubmit}><Send size={14} /> Submit Indent</button>
          </>
        }
      />

      <div className="erp-card">
        <div className="erp-grid-2">
          <div>
            <h4 className="erp-sec-title">Approval Flow</h4>
            <div className="erp-fields-3">
              <label>
                <span>Level 1 Approver<em>*</em></span>
                <select value={approver1} onChange={(e) => setApprover1(e.target.value)}>
                  <option>Main Store</option>
                  <option>Central Store Manager</option>
                </select>
              </label>
              <label>
                <span>Level 2 Approver (Optional)<em>*</em></span>
                <select value={approver2} onChange={(e) => setApprover2(e.target.value)}>
                  <option>OP Pharmacy</option>
                  <option>Chief Medical Officer</option>
                </select>
              </label>
              <div className="erp-radio-field">
                <span>Approval Required<em>*</em></span>
                <div className="erp-radios">
                  {["Yes", "No"].map((opt) => (
                    <label key={opt} className="erp-radio-opt">
                      <input type="radio" checked={approvalReq === opt} onChange={() => setApprovalReq(opt)} />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="erp-sec-title">Details</h4>
            <div className="erp-fields-3">
              <label>
                <span>Search Item</span>
                <input value={itemSearch} onChange={(e) => setItemSearch(e.target.value)} placeholder="Search By Item Name" />
              </label>
              <label>
                <span>From Location<em>*</em></span>
                <select value={fromLoc} onChange={(e) => setFromLoc(e.target.value)}>
                  <option>Main Store</option>
                  <option>Central Warehouse</option>
                </select>
              </label>
              <label>
                <span>To Location<em>*</em></span>
                <select value={toLoc} onChange={(e) => setToLoc(e.target.value)}>
                  <option>OP Pharmacy</option>
                  <option>OP Dressing Room</option>
                  <option>Day Care OP</option>
                </select>
              </label>
              <label>
                <span>From Date<em>*</em></span>
                <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
              </label>
              <label>
                <span>To Date<em>*</em></span>
                <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Item Requested</h4>
          <button
            type="button"
            className="btn blue-soft-btn op-mini-btn"
            onClick={() =>
              setItems((old) => [
                ...old,
                { name: "Azithromycin 500 mg Tab", generic: "Azithromycin", batch: "B24051610", mfg: "05 / 2026", exp: "04 / 2028", pack: "10*6", qtyOrd: 20, qtyRec: 20, unit: "Strip", mrp: 42.5, rate: 30 }
              ])
            }
          >
            <Plus size={13} /> Add Item
          </button>
        </div>
        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr>
                <th>S. No.</th>
                <th>Drug Name / Brand<em>*</em></th>
                <th>Generic Name</th>
                <th>Batch No<em>*</em></th>
                <th>Mfg Date</th>
                <th>Exp Date<em>*</em></th>
                <th>Pack Size</th>
                <th>Qty Ordered</th>
                <th>Qty Received</th>
                <th>Unit</th>
                <th>MRP (₹)</th>
                <th>Rate (₹)</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((r, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td><input className="erp-cell-inp lg" value={r.name} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} /></td>
                  <td>{r.generic}</td>
                  <td>{r.batch}</td>
                  <td>{r.mfg}</td>
                  <td>{r.exp}</td>
                  <td>{r.pack}</td>
                  <td><input type="number" className="erp-cell-inp xs" value={r.qtyOrd} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, qtyOrd: e.target.value } : x)))} /></td>
                  <td>{r.qtyRec}</td>
                  <td>
                    <select className="erp-cell-inp sm" value={r.unit} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, unit: e.target.value } : x)))}>
                      <option>Strip</option>
                      <option>Syrup</option>
                      <option>Box</option>
                    </select>
                  </td>
                  <td>{Number(r.mrp).toFixed(2)}</td>
                  <td>{Number(r.rate).toFixed(2)}</td>
                  <td><b>{(Number(r.qtyOrd || 0) * Number(r.rate || 0)).toFixed(2)}</b></td>
                  <td>
                    <button type="button" className="icon-btn red-action" onClick={() => setItems((old) => old.filter((_, i) => i !== idx))}>
                      <Trash2 size={13} />
                    </button>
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

      <div className="erp-grid-3">
        <AttachmentsBox files={files} onAddFiles={(p) => setFiles((o) => [...o, ...p])} onRemoveFile={(i) => setFiles((o) => o.filter((_, idx) => idx !== i))} />
        <NotesBox value={notes} onChange={setNotes} />
        <div className="erp-card">
          <h4 className="erp-sec-title">Indent History</h4>
          <div className="erp-kv-list">
            <div><span>Created By</span><b>Ramesh Kumar (OP Pharmacy)</b><small>16/05/2026 10:30 AM</small></div>
            <div><span>Status</span><span className="pill blue">Draft</span><span /></div>
            <div><span>Last Updated By</span><b>Ramesh Kumar</b><small>16/05/2026 10:30 AM</small></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DepartmentIssueView({ medicines, onIssueStock, onBack, onNotify }) {
  const [store, setStore] = useState("Main Store");
  const [issuedBy, setIssuedBy] = useState("Sathish Kumar");
  const [storeLoc, setStoreLoc] = useState("Shelf A - Row 03");
  const [authBy, setAuthBy] = useState("Store Manager");
  const [issueType, setIssueType] = useState("General Stock");
  const [remarks, setRemarks] = useState("Approved for issue");
  const [items, setItems] = useState(() =>
    medicines.slice(0, 3).map((m, idx) => ({
      selected: idx < 2,
      medId: m.id,
      name: m.name,
      uom: 1,
      batch: m.batch || `B2405160${idx + 1}`,
      exp: "04 / 2028",
      available: Number(m.stock || 100),
      ordered: 100,
      issueQty: 20 + idx * 10,
      pack: 1,
      selling: Number(m.salePrice || 22),
      unit: "Strip",
      purchase: Number(m.purchase || 12),
      note: idx === 0 ? "Fever & Pain" : idx === 1 ? "Antibiotic use" : "Regular OP demand"
    }))
  );
  const [files, setFiles] = useState([
    { name: "Invoice - 4589.pdf", size: "245 KB" },
    { name: "Challan - 4589.jpg", size: "180 KB" }
  ]);
  const [notes, setNotes] = useState("");

  const totalIssueQty = items.reduce((s, r) => s + Number(r.issueQty || 0), 0);

  const handleSubmitIssue = () => {
    const selected = items.filter((i) => i.selected && Number(i.issueQty) > 0);
    if (selected.length === 0) {
      onNotify?.("Select at least one item to issue");
      return;
    }
    selected.forEach((it) => {
      if (it.medId) onIssueStock?.(it.medId, -Number(it.issueQty));
    });
    onNotify?.(`Issued ${totalIssueQty} units from ${store}`);
    onBack();
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Department Issue"
        onBack={onBack}
        title="Department Issue"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}><XCircle size={14} /> Cancel</button>
            <button type="button" className="erp-btn-outline" onClick={() => onNotify?.("Issue saved as draft")}><Save size={14} /> Save as Draft</button>
            <button type="button" className="erp-btn-primary" onClick={handleSubmitIssue}><Send size={14} /> Submit Issue</button>
          </>
        }
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">From (Store Details)</h4>
        <div className="erp-fields-6">
          <label><span>Warehouse / Store<em>*</em></span><select value={store} onChange={(e) => setStore(e.target.value)}><option>Main Store</option><option>Central Warehouse</option></select></label>
          <label><span>Issued By<em>*</em></span><input value={issuedBy} onChange={(e) => setIssuedBy(e.target.value)} /></label>
          <label><span>Store Location</span><select value={storeLoc} onChange={(e) => setStoreLoc(e.target.value)}><option>Shelf A - Row 03</option><option>Shelf B - Row 01</option></select></label>
          <label><span>Issue Authorization</span><select value={authBy} onChange={(e) => setAuthBy(e.target.value)}><option>Store Manager</option><option>Chief Pharmacist</option></select></label>
          <div className="erp-radio-field">
            <span>Issue Type</span>
            <div className="erp-radios">
              {["General Stock", "Batch Stock"].map((t) => (
                <label key={t} className="erp-radio-opt">
                  <input type="radio" checked={issueType === t} onChange={() => setIssueType(t)} />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </div>
          <label><span>Remarks</span><input value={remarks} onChange={(e) => setRemarks(e.target.value)} /></label>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Item to be Issued</h4>
          <div className="actions">
            <button
              type="button"
              className="btn blue-soft-btn op-mini-btn"
              onClick={() =>
                setItems((old) => [
                  ...old,
                  { selected: true, name: medicines[3]?.name || "Cetirizine 10mg", uom: 1, batch: "B24051608", exp: "04 / 2028", available: 120, ordered: 50, issueQty: 20, pack: 1, selling: 18, unit: "Strip", purchase: 11, note: "Allergy OP" }
                ])
              }
            >
              <Plus size={13} /> Add Item
            </button>
            <button type="button" className="erp-btn-outline sm" onClick={() => onNotify?.("Imported open indent items")}>
              Import from Indent
            </button>
            <button type="button" className="erp-btn-pdf sm" onClick={() => setItems([])}>
              <Trash2 size={13} /> Clear All
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr>
                <th>Select</th>
                <th>S. No.</th>
                <th>Item Name</th>
                <th>Sale Uom</th>
                <th>Batch No<em>*</em></th>
                <th>Exp Date<em>*</em></th>
                <th>Available Qty</th>
                <th>Ordered Qty</th>
                <th>Issue Qty</th>
                <th>Pack</th>
                <th>Selling Price</th>
                <th>Unit</th>
                <th>Purchase Price (₹)</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r, idx) => (
                <tr key={idx}>
                  <td><input type="checkbox" checked={r.selected} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, selected: e.target.checked } : x)))} /></td>
                  <td>{idx + 1}</td>
                  <td><b>{r.name}</b></td>
                  <td>{r.uom}</td>
                  <td>{r.batch}</td>
                  <td>{r.exp}</td>
                  <td><b className="erp-green-amt">{r.available}</b></td>
                  <td>{r.ordered}</td>
                  <td><input type="number" className="erp-cell-inp xs" value={r.issueQty} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, issueQty: e.target.value } : x)))} /></td>
                  <td>{r.pack}</td>
                  <td>{r.selling}</td>
                  <td>{r.unit}</td>
                  <td>{Number(r.purchase).toFixed(2)}</td>
                  <td>{r.note}</td>
                  <td>
                    <button type="button" className="icon-btn red-action" onClick={() => setItems((old) => old.filter((_, i) => i !== idx))}>
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="erp-table-summary-right">
          <span>Total Items : <b>{items.length}</b></span>
          <span>Total Issue Qty : <b>{totalIssueQty}</b></span>
        </div>
      </div>

      <div className="erp-grid-3">
        <AttachmentsBox files={files} onAddFiles={(p) => setFiles((o) => [...o, ...p])} onRemoveFile={(i) => setFiles((o) => o.filter((_, idx) => idx !== i))} />
        <NotesBox value={notes} onChange={setNotes} />
        <div className="erp-card">
          <h4 className="erp-sec-title">Issue history</h4>
          <div className="erp-timeline">
            <div><span className="dot green" /><div><b>Draft Created</b><small>By Ramesh Kumar (OP Pharmacy)</small></div><span>16/05/2026 10:15 AM</span></div>
            <div><span className="dot blue" /><div><b>Submitted</b><small>By Ramesh Kumar (OP Pharmacy)</small></div><span>16/05/2026 10:30 AM</span></div>
            <div><span className="dot amber" /><div><b>Approved</b><small>By Store Manager</small></div><span>16/05/2026 11:30 AM</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DepartmentReceiveView({ onSubmitReceive, onBack, onNotify }) {
  const [receiveNo, setReceiveNo] = useState("RCV/2026/000156");
  const [receiveDate, setReceiveDate] = useState("2026-05-16");
  const [department, setDepartment] = useState("OP Pharmacy");
  const [location, setLocation] = useState("Main store - shelf A - Row 03");
  const [items, setItems] = useState(
    SAMPLE_REQ_ITEMS.map((r, i) => ({ ...r, selected: i < 2, damage: 0, short: 0 }))
  );
  const [files, setFiles] = useState([
    { name: "Request_List.xlsx", size: "125 KB" },
    { name: "Usage_Details.pdf", size: "125 KB" }
  ]);
  const [notes, setNotes] = useState("Please approve the receipt. Items verified at OP counter.");

  const handleConfirm = () => {
    onSubmitReceive({ receiveNo, department, items });
    onNotify?.(`${receiveNo} submitted & stock received at ${department}`);
    onBack();
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Department Receive"
        onBack={onBack}
        title="Department Receive"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}><XCircle size={14} /> Cancel</button>
            <button type="button" className="erp-btn-outline" onClick={() => onNotify?.("Saved as draft")}><Save size={14} /> Save as Draft</button>
            <button type="button" className="erp-btn-primary" onClick={handleConfirm}><Send size={14} /> Submit Receive</button>
          </>
        }
      />

      <div className="erp-grid-2">
        <div className="erp-card">
          <h4 className="erp-sec-title">Receive Information</h4>
          <div className="erp-fields-3">
            <label><span>Receive No<em>*</em></span><input value={receiveNo} onChange={(e) => setReceiveNo(e.target.value)} /></label>
            <label><span>Receive Date<em>*</em></span><input type="date" value={receiveDate} onChange={(e) => setReceiveDate(e.target.value)} /></label>
            <label><span>Reference Type</span><select><option>Department Indent</option><option>Direct Issue</option></select></label>
            <label><span>Department<em>*</em></span><select value={department} onChange={(e) => setDepartment(e.target.value)}><option>OP Pharmacy</option><option>IP Pharmacy</option></select></label>
            <label><span>Location<em>*</em></span><input value={location} onChange={(e) => setLocation(e.target.value)} /></label>
            <label><span>Requested By<em>*</em></span><input defaultValue="Ramesh Kumar" /></label>
            <label><span>Received By<em>*</em></span><select><option>Sathish Kumar</option><option>Ramesh Kumar</option></select></label>
            <label><span>Checked By<em>*</em></span><select><option>Normal</option><option>Pharmacist Divya</option></select></label>
            <label><span>Remarks</span><input defaultValue="Materials received in good condition" /></label>
          </div>
        </div>

        <div className="erp-card">
          <h4 className="erp-sec-title">From (Store Details)</h4>
          <div className="erp-fields-3">
            <label><span>Warehouse / Store<em>*</em></span><select><option>Main Store</option></select></label>
            <label><span>Store Location</span><select><option>Shelf A - Row 03</option></select></label>
            <label><span>Issues No.</span><select><option>ISS/2026/00078</option></select></label>
            <label><span>Issued By<em>*</em></span><input defaultValue="Sathish Kumar" /></label>
            <label><span>Issue Authorization</span><select><option>Store Manager</option></select></label>
            <label><span>Issues Date</span><input type="date" defaultValue="2026-05-16" /></label>
            <label><span>Delivery / Challan No.</span><input defaultValue="DC/4589/24" /></label>
          </div>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Item to be Received</h4>
          <div className="actions">
            <button type="button" className="btn blue-soft-btn op-mini-btn" onClick={() => setItems((o) => [...o, { ...SAMPLE_REQ_ITEMS[0], selected: true, damage: 0, short: 0 }])}><Plus size={13} /> Add Item</button>
            <button type="button" className="erp-btn-pdf sm" onClick={() => setItems([])}><Trash2 size={13} /> Clear All</button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr>
                <th></th><th>S. No.</th><th>Drug Name / Brand<em>*</em></th><th>Generic</th><th>Batch No<em>*</em></th><th>Exp Date<em>*</em></th><th>Unit</th><th>Issue Qty</th><th>Received Qty</th><th>Damage Qty</th><th>Short Qty</th><th>MRP (₹)</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r, idx) => (
                <tr key={idx}>
                  <td><input type="checkbox" checked={r.selected} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, selected: e.target.checked } : x)))} /></td>
                  <td>{idx + 1}</td>
                  <td><b>{r.name}</b></td>
                  <td>{r.generic}</td>
                  <td>{r.batch}</td>
                  <td>{r.exp}</td>
                  <td>{r.unit}</td>
                  <td>{r.qtyOrd}</td>
                  <td><input type="number" className="erp-cell-inp xs" value={r.qtyRec} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, qtyRec: e.target.value } : x)))} /></td>
                  <td><input type="number" className="erp-cell-inp xs" value={r.damage} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, damage: e.target.value } : x)))} /></td>
                  <td><input type="number" className="erp-cell-inp xs" value={r.short} onChange={(e) => setItems((old) => old.map((x, i) => (i === idx ? { ...x, short: e.target.value } : x)))} /></td>
                  <td>{Number(r.mrp).toFixed(2)}</td>
                  <td><button type="button" className="icon-btn red-action" onClick={() => setItems((o) => o.filter((_, i) => i !== idx))}><Trash2 size={13} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-3">
        <AttachmentsBox files={files} onAddFiles={(p) => setFiles((o) => [...o, ...p])} onRemoveFile={(i) => setFiles((o) => o.filter((_, idx) => idx !== i))} />
        <NotesBox value={notes} onChange={setNotes} />
        <div className="erp-card">
          <h4 className="erp-sec-title">Indent History</h4>
          <div className="erp-kv-list">
            <div><span>Created By</span><b>Ramesh Kumar (OP Pharmacy)</b><small>16/05/2026 10:30 AM</small></div>
            <div><span>Status</span><span className="pill blue">Draft</span><span /></div>
            <div><span>Last Updated By</span><b>Ramesh Kumar</b><small>16/05/2026 10:30 AM</small></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DepartmentLocationView({ onBack, onNotify }) {
  const [bins, setBins] = useState([
    { code: "BIN-A03-01", desc: "Shelf A - Row 03 - Bin 01", type: "Pick Bin", cap: "50.00", curr: "35.40", avail: "14.60", isDef: "Yes", status: "Active", remarks: "Frequently used items" },
    { code: "BIN-A03-02", desc: "Shelf A - Row 03 - Bin 02", type: "Pick Bin", cap: "50.00", curr: "42.20", avail: "7.80", isDef: "No", status: "Active", remarks: "Antibiotics" },
    { code: "BIN-A03-03", desc: "Shelf A - Row 03 - Bin 03", type: "Pick Bin", cap: "50.00", curr: "18.75", avail: "31.25", isDef: "No", status: "Active", remarks: "Pain relief items" },
    { code: "BIN-A03-04", desc: "Shelf A - Row 03 - Bin 04", type: "Pick Bin", cap: "50.00", curr: "0.00", avail: "50.00", isDef: "No", status: "Active", remarks: "Reserved" },
    { code: "BIN-A03-05", desc: "Shelf A - Row 03 - Bin 05", type: "Pick Bin", cap: "50.00", curr: "25.60", avail: "24.40", isDef: "No", status: "Active", remarks: "Vitamins" },
    { code: "BIN-A03-06", desc: "Shelf A - Row 03 - Bin 06", type: "Pick Bin", cap: "50.00", curr: "32.10", avail: "17.90", isDef: "No", status: "Pending", remarks: "General items" },
    { code: "BIN-A03-07", desc: "Shelf A - Row 03 - Bin 07", type: "Bulk Bin", cap: "100.00", curr: "70.00", avail: "30.00", isDef: "No", status: "Active", remarks: "Bulk stocks" }
  ]);
  const [perms, setPerms] = useState([true, true, true, true, false, false]);
  const [files, setFiles] = useState([
    { name: "Request_List.xlsx", size: "125 KB" },
    { name: "Usage_Details.pdf", size: "125 KB" }
  ]);
  const [notes, setNotes] = useState("This location is used to store fast moving pharmacy items. Keep clean and maintain temperature.");

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Department Location Management"
        onBack={onBack}
        title="Department Location Management"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}><XCircle size={14} /> Cancel</button>
            <button type="button" className="erp-btn-outline" onClick={() => onNotify?.("Location saved as draft")}><Save size={14} /> Save as Draft</button>
            <button type="button" className="erp-btn-primary" onClick={() => { onNotify?.("Location & bin mapping saved"); onBack(); }}><CheckCircle2 size={14} /> Save Location</button>
          </>
        }
      />

      <div className="erp-grid-3-wide">
        <div className="erp-card">
          <h4 className="erp-sec-title">Location Information</h4>
          <div className="erp-fields-3">
            <label><span>Location Code<em>*</em></span><input defaultValue="LOC / 2026 / 00045" /></label>
            <label><span>Location Name<em>*</em></span><input defaultValue="Shelf A - Row 03" /></label>
            <label><span>Parent Location<em>*</em></span><select><option>Pharmacy Zone</option><option>Main Store</option></select></label>
            <label><span>Location Type<em>*</em></span><select><option>Shelf / Rack</option><option>Cold Room</option></select></label>
            <label><span>Warehouse / Store<em>*</em></span><select><option>Main store</option></select></label>
            <label><span>Zone</span><select><option>Pharmacy Zone</option></select></label>
            <label><span>Department (Receive to)<em>*</em></span><select><option>OP Pharmacy</option><option>IP Pharmacy</option></select></label>
            <label><span>Floor / Area<em>*</em></span><select><option>Ground Floor</option></select></label>
            <label><span>Aisle</span><input defaultValue="Aisle 1" /></label>
            <label><span>Status<em>*</em></span><select><option>Active</option><option>Inactive</option></select></label>
            <label><span>Capacity / Max Load</span><input defaultValue="500.00 Kg" /></label>
            <label><span>Temperature Range</span><input defaultValue="15 - 25 °C" /></label>
          </div>
        </div>

        <div className="erp-card">
          <h4 className="erp-sec-title">Location Hierarchy</h4>
          <div className="erp-tree">
            <div className="erp-tree-node l0">Main Store</div>
            <div className="erp-tree-node l1">Ground Floor</div>
            <div className="erp-tree-node l2">Pharmacy Zone</div>
            <div className="erp-tree-node l3">Aisle 1</div>
          </div>
          <div className="erp-selected-loc-pill">Shelf A - Row 03 ( LOC / 2026 / 00045 )</div>
        </div>

        <div className="erp-card">
          <h4 className="erp-sec-title">Location Details</h4>
          <div className="erp-kv-simple">
            <div><span>Total Bins</span><b>{bins.length}</b></div>
            <div><span>Occupied Bins</span><b>{bins.filter((b) => Number(b.curr) > 0).length}</b></div>
            <div><span>Available Bins</span><b>{bins.filter((b) => Number(b.curr) === 0).length}</b></div>
            <div><span>Total Capacity</span><b>500.00 Kg</b></div>
            <div><span>Utilized Capacity</span><b className="erp-blue-txt">265.30 Kg (53.06%)</b></div>
            <div><span>Default Bin</span><b className="erp-blue-txt">Bin - A03 - 01</b></div>
            <div><span>Last Updated By</span><b>Satish Kumar</b></div>
          </div>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Bin Mapping</h4>
          <button
            type="button"
            className="btn blue-soft-btn op-mini-btn"
            onClick={() =>
              setBins((old) => [
                ...old,
                { code: `BIN-A03-0${old.length + 1}`, desc: `Shelf A - Row 03 - Bin 0${old.length + 1}`, type: "Pick Bin", cap: "50.00", curr: "0.00", avail: "50.00", isDef: "No", status: "Active", remarks: "New Bin" }
              ])
            }
          >
            <Plus size={13} /> Add Bin
          </button>
        </div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>S. No.</th><th>Bin Code<em>*</em></th><th>Bin Name / Description</th><th>Bin Type</th><th>Capacity (Kg)</th><th>Current Stock (Kg)</th><th>Available (Kg)</th><th>Is Default</th><th>Status</th><th>Remarks</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bins.map((b, idx) => (
                <tr key={b.code}>
                  <td>{idx + 1}</td>
                  <td><b>{b.code}</b></td>
                  <td>{b.desc}</td>
                  <td>{b.type}</td>
                  <td>{b.cap}</td>
                  <td>{b.curr}</td>
                  <td><b className="erp-green-amt">{b.avail}</b></td>
                  <td><b className={b.isDef === "Yes" ? "erp-green-amt" : ""}>{b.isDef}</b></td>
                  <td><span className={`pill ${b.status === "Active" ? "green" : "amber"}`}>{b.status}</span></td>
                  <td>{b.remarks}</td>
                  <td>
                    <button type="button" className="icon-btn red-action" onClick={() => setBins((old) => old.filter((_, i) => i !== idx))}>
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-4-bottom">
        <div className="erp-card">
          <h4 className="erp-sec-title">Location Permissions</h4>
          <div className="erp-check-stack">
            {[
              "Allow Stock Receive",
              "Allow Stock Issue",
              "Allow Stock Transfer",
              "Allow Stock Adjustment",
              "Is Default Receive Location for Department",
              "Requires Approval for Issue"
            ].map((lbl, i) => (
              <label key={lbl} className="erp-chk-row">
                <input
                  type="checkbox"
                  checked={perms[i]}
                  onChange={(e) => setPerms((old) => old.map((v, j) => (j === i ? e.target.checked : v)))}
                />
                <span>{lbl}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="erp-card">
          <h4 className="erp-sec-title">Additional Information</h4>
          <div className="erp-kv-simple">
            <div><span>RFID / Barcode</span><b>LOC20260046</b></div>
            <div><span>Created By</span><b>Ramesh Kumar</b></div>
            <div><span>Created On</span><b>16/05/2026 10:15 Am</b></div>
            <div><span>Last updated By</span><b>Satish Kumar</b></div>
            <div><span>Last updated On</span><b>16/05/2026 11:20 Am</b></div>
          </div>
        </div>
        <NotesBox value={notes} onChange={setNotes} />
        <AttachmentsBox files={files} onAddFiles={(p) => setFiles((o) => [...o, ...p])} onRemoveFile={(i) => setFiles((o) => o.filter((_, idx) => idx !== i))} />
      </div>
    </div>
  );
}

export function SupplierReturnView({ onSubmitReturn, onBack, onNotify }) {
  const [supplier, setSupplier] = useState("Medplus Pharma Ltd");
  const [returnType, setReturnType] = useState("Non Movable Item");
  const [items, setItems] = useState([
    { selected: true, code: "ITEM-00125", name: "Paracetamol 500mg Tablet", batch: "BATCH-00125", uom: "STRIP", rec: 20, ret: 10, dmg: 2, cost: 15, reason: "Damaged Packing", status: "Returned" },
    { selected: false, code: "ITEM-00126", name: "Amoxicillin 250mg Capsule", batch: "BATCH-00126", uom: "STRIP", rec: 30, ret: 10, dmg: 0, cost: 20, reason: "Short Expiry", status: "Returned" },
    { selected: true, code: "ITEM-00127", name: "Cetirizine 10mg Tablet", batch: "BATCH-00127", uom: "STRIP", rec: 15, ret: 5, dmg: 1, cost: 18, reason: "Damaged Packing", status: "Pending" }
  ]);
  const [files, setFiles] = useState([
    { name: "Request_List.xlsx", size: "125 KB" },
    { name: "Usage_Details.pdf", size: "125 KB" }
  ]);

  const totals = useMemo(() => {
    const qty = items.reduce((s, r) => s + Number(r.ret || 0), 0);
    const dmg = items.reduce((s, r) => s + Number(r.dmg || 0), 0);
    const amt = items.reduce((s, r) => s + Number(r.ret || 0) * Number(r.cost || 0), 0);
    const tax = amt * 0.18;
    return { qty, dmg, amt, tax, net: amt + tax };
  }, [items]);

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Supplier Return"
        onBack={onBack}
        title="Supplier Return"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}><XCircle size={14} /> Cancel</button>
            <button type="button" className="erp-btn-outline" onClick={() => onNotify?.("Supplier Return saved as draft")}><Save size={14} /> Save as Draft</button>
            <button
              type="button"
              className="erp-btn-primary"
              onClick={() => {
                onSubmitReturn(items);
                onNotify?.(`Supplier return submitted (${totals.qty} units)`);
                onBack();
              }}
            >
              <Send size={14} /> Submit Return
            </button>
          </>
        }
      />

      <div className="erp-grid-3-wide">
        <div className="erp-card">
          <h4 className="erp-sec-title">Return Information</h4>
          <div className="erp-fields-3">
            <label><span>Supplier Return No</span><input defaultValue="SRN - 2026 - 001145" /></label>
            <label><span>Return Date<em>*</em></span><input type="date" defaultValue="2026-06-16" /></label>
            <label>
              <span>Supplier Name<em>*</em></span>
              <select value={supplier} onChange={(e) => setSupplier(e.target.value)}>
                <option>Medplus Pharma Ltd</option>
                <option>Apollo Distributor</option>
                <option>Sun Pharma Laboratories Ltd.</option>
              </select>
            </label>
            <label><span>Supplier Code</span><input defaultValue="SUPP-00045" /></label>
            <label>
              <span>Return Type</span>
              <select value={returnType} onChange={(e) => setReturnType(e.target.value)}>
                <option>Non Movable Item</option>
                <option>Short Expiry</option>
                <option>Damaged Goods</option>
              </select>
            </label>
            <label><span>GRN No<em>*</em></span><input defaultValue="GRN - 2026 - 001145" /></label>
            <label><span>Return Location<em>*</em></span><select><option>OP Pharmacy &amp; General Store</option></select></label>
            <label><span>Return Status</span><select><option>Pending</option><option>Returned</option></select></label>
            <label><span>Created By</span><select><option>Admin</option></select></label>
          </div>
        </div>

        <div className="erp-card">
          <h4 className="erp-sec-title">Supplier Details</h4>
          <div className="erp-kv-simple">
            <div><span>Supplier Name</span><b>{supplier}</b></div>
            <div><span>Supplier Code</span><b>SUPP-00045</b></div>
            <div><span>Contact Person</span><b>Ravi Kumar</b></div>
            <div><span>Mobile Number</span><b>+91 98400 56789</b></div>
            <div><span>GST Number</span><b>33AADCM1234F1Z5</b></div>
            <div><span>Payment Terms</span><b>30 Days</b></div>
          </div>
        </div>

        <div className="erp-card">
          <h4 className="erp-sec-title">Return Summary</h4>
          <div className="erp-kv-simple">
            <div><span>Total Items</span><b>{items.length}</b></div>
            <div><span>Total Return Qty</span><b>{totals.qty.toFixed(2)}</b></div>
            <div><span>Total Damaged Qty</span><b>{totals.dmg.toFixed(2)}</b></div>
            <div><span>Total Return Amount</span><b>₹ {totals.amt.toFixed(2)}</b></div>
            <div><span>Tax Amount (18%)</span><b>₹ {totals.tax.toFixed(2)}</b></div>
            <div><span><b>Net Return Value</b></span><b className="erp-green-amt">₹ {totals.net.toFixed(2)}</b></div>
          </div>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Return Item Details</h4>
          <div className="actions">
            <button type="button" className="btn blue-soft-btn op-mini-btn" onClick={() => setItems((o) => [...o, { selected: true, code: `ITEM-0012${o.length + 5}`, name: "Dolo 650mg Tablet", batch: "DCM-2501", uom: "STRIP", rec: 40, ret: 10, dmg: 0, cost: 16, reason: "Excess Stock", status: "Pending" }])}><Plus size={13} /> Add Item</button>
            <button type="button" className="erp-btn-pdf sm" onClick={() => setItems([])}><Trash2 size={13} /> Clear All</button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr>
                <th></th><th>S. No.</th><th>Indent Code</th><th>Item Name</th><th>Batch No</th><th>UOM</th><th>Received Qty</th><th>Return Qty</th><th>Damaged Qty</th><th>Unit Cost (₹)</th><th>Return Value (₹)</th><th>Reason</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r, idx) => (
                <tr key={idx}>
                  <td><input type="checkbox" checked={r.selected} onChange={(e) => setItems((o) => o.map((x, i) => (i === idx ? { ...x, selected: e.target.checked } : x)))} /></td>
                  <td>{idx + 1}</td>
                  <td>{r.code}</td>
                  <td><b>{r.name}</b></td>
                  <td>{r.batch}</td>
                  <td>{r.uom}</td>
                  <td>{r.rec}</td>
                  <td><input type="number" className="erp-cell-inp xs" value={r.ret} onChange={(e) => setItems((o) => o.map((x, i) => (i === idx ? { ...x, ret: e.target.value } : x)))} /></td>
                  <td>{r.dmg}</td>
                  <td>{Number(r.cost).toFixed(2)}</td>
                  <td><b>{(Number(r.ret || 0) * Number(r.cost || 0)).toFixed(2)}</b></td>
                  <td>{r.reason}</td>
                  <td><span className={`pill ${r.status === "Returned" ? "green" : "amber"}`}>{r.status}</span></td>
                  <td><button type="button" className="icon-btn red-action" onClick={() => setItems((o) => o.filter((_, i) => i !== idx))}><Trash2 size={13} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-3-wide">
        <div className="erp-card">
          <h4 className="erp-sec-title">Quality Inspection Details</h4>
          <div className="erp-fields-2">
            <label><span>Inspection Required</span><select><option>Yes</option><option>No</option></select></label>
            <label><span>Inspector Name</span><input defaultValue="Krishna" /></label>
            <label><span>Inspection Date</span><input type="date" defaultValue="2026-05-16" /></label>
            <label><span>QC Reference No</span><input defaultValue="QC-2026-00078" /></label>
          </div>
        </div>
        <div className="erp-card">
          <h4 className="erp-sec-title">Return Logistics</h4>
          <div className="erp-fields-2">
            <label><span>Pickup Required</span><select><option>Yes</option><option>No</option></select></label>
            <label><span>Pickup Date</span><input type="date" defaultValue="2026-05-18" /></label>
            <label><span>Transport Mode</span><input defaultValue="Road" /></label>
            <label><span>Tracking No</span><input defaultValue="TN-4563179" /></label>
          </div>
        </div>
        <div className="erp-card">
          <h4 className="erp-sec-title">Return History</h4>
          <table className="erp-table compact">
            <thead><tr><th>Date &amp; Time</th><th>User</th><th>Activity</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>16/05/2026 10:30AM</td><td>Admin</td><td>Return Created</td><td>Draft</td></tr>
              <tr><td>17/05/2026 11:15AM</td><td>Manager</td><td>Return Approved</td><td>Approved</td></tr>
              <tr><td>18/05/2026 09:15AM</td><td>Store User</td><td>Item Dispatched</td><td>In Transit</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-2">
        <AttachmentsBox files={files} onAddFiles={(p) => setFiles((o) => [...o, ...p])} onRemoveFile={(i) => setFiles((o) => o.filter((_, idx) => idx !== i))} />
        <div className="erp-card">
          <h4 className="erp-sec-title">Location Information</h4>
          <div className="erp-fields-3">
            <label><span>Warehouse Location</span><input defaultValue="Main warehouse" /></label>
            <label><span>Rack / Bin Number</span><input defaultValue="R-12 / Bin-07" /></label>
            <label><span>Return Holding Area</span><input defaultValue="RET-AREA-01" /></label>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DeptIndentReportView({ onBack, onNotify }) {
  const [subTab, setSubTab] = useState("Indent Wise Summary");
  const [deptFilter, setDeptFilter] = useState("OP Pharmacy");
  const [notes, setNotes] = useState("Please verify pending indents for OP Pharmacy operation.");

  const summaryRows = [
    { id: "IND/2026/000067", date: "16/05/2026", dept: "OP Pharmacy", items: 5, indQty: 120, indVal: 12450, issQty: 120, issVal: 12450, recQty: 120, recVal: 12450, pendQty: 0, pendVal: 0, status: "Completed" },
    { id: "IND/2026/000087", date: "16/05/2026", dept: "OP Pharmacy", items: 6, indQty: 100, indVal: 9850, issQty: 80, issVal: 7850, recQty: 80, recVal: 7850, pendQty: 20, pendVal: 2000, status: "Partial" },
    { id: "IND/2026/000097", date: "16/05/2026", dept: "OP Pharmacy", items: 7, indQty: 80, indVal: 7650, issQty: 60, issVal: 5650, recQty: 40, recVal: 3850, pendQty: 40, pendVal: 3800, status: "Active" }
  ];

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Department Indent Issue Receive Report"
        onBack={onBack}
        title="Department Indent Issue Receive Report"
        rightActions={
          <>
            <button type="button" className="erp-btn-outline" onClick={onBack}><XCircle size={14} /> Cancel</button>
            <button type="button" className="erp-btn-outline" onClick={() => exportToCsv("indent-issue-receive.csv", ["Indent No", "Date", "Department", "Indent Qty", "Issued Qty", "Received Qty", "Status"], summaryRows.map((r) => [r.id, r.date, r.dept, r.indQty, r.issQty, r.recQty, r.status]))}><Download size={14} /> Export CSV</button>
            <button type="button" className="erp-btn-primary" onClick={() => onNotify?.("Report refreshed for " + deptFilter)}><Send size={14} /> Search/Generate Report</button>
          </>
        }
      />

      <div className="erp-grid-2">
        <div className="erp-card">
          <h4 className="erp-sec-title">Filter Criteria</h4>
          <div className="erp-fields-4">
            <label><span>From Date<em>*</em></span><input type="date" defaultValue="2026-05-27" /></label>
            <label><span>Receive Date<em>*</em></span><input type="date" defaultValue="2026-06-16" /></label>
            <label><span>Report Type<em>*</em></span><select><option>Indent Wise Summary</option><option>Item Wise Summary</option></select></label>
            <label><span>Department<em>*</em></span><select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}><option>OP Pharmacy</option><option>All Departments</option></select></label>
            <label><span>Indent No<em>*</em></span><input defaultValue="IND/2026/000067" /></label>
            <label><span>Location</span><select><option>Main store - shelf A - Row 03</option></select></label>
            <label><span>Requested By</span><input defaultValue="Ramesh Kumar" /></label>
            <div className="erp-filter-btns">
              <button type="button" className="erp-btn-outline" onClick={() => onNotify?.("Filters reset")}><RotateCcw size={13} /> Reset Filters</button>
            </div>
          </div>
        </div>

        <div className="erp-card">
          <h4 className="erp-sec-title">Report Summary</h4>
          <div className="erp-kv-simple">
            <div><span>Total Indents</span><b className="erp-blue-txt">5</b></div>
            <div><span>Total Items</span><b className="erp-blue-txt">25</b></div>
            <div><span>Total Indent Qty</span><b className="erp-blue-txt">500</b></div>
            <div><span>Total Issued Qty</span><b className="erp-blue-txt">420</b></div>
            <div><span>Total Received Qty</span><b className="erp-blue-txt">395</b></div>
            <div><span>Pending Receive Qty</span><b className="erp-blue-txt">25</b></div>
            <div><span>Total Value (₹)</span><b className="erp-green-amt">45,875.60</b></div>
          </div>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-subtabs-row">
          {["Indent Wise Summary", "Item Wise Summary", "Indent Issues Receive Details"].map((t) => (
            <button key={t} type="button" className={`erp-subtab ${subTab === t ? "active" : ""}`} onClick={() => setSubTab(t)}>
              {t}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table className="erp-table compact">
            <thead>
              <tr>
                <th rowSpan={2}>S. No.</th>
                <th rowSpan={2}>Indent No.</th>
                <th rowSpan={2}>Indent Date</th>
                <th rowSpan={2}>Department</th>
                <th rowSpan={2}>Items</th>
                <th colSpan={2} className="grp-th">Indent</th>
                <th colSpan={2} className="grp-th">Issued</th>
                <th colSpan={2} className="grp-th">Received</th>
                <th colSpan={2} className="grp-th">Pending</th>
                <th rowSpan={2}>Status</th>
              </tr>
              <tr>
                <th>Qty</th><th>Value (₹)</th>
                <th>Qty</th><th>Value (₹)</th>
                <th>Qty</th><th>Value (₹)</th>
                <th>Qty</th><th>Value (₹)</th>
              </tr>
            </thead>
            <tbody>
              {summaryRows.map((r, idx) => (
                <tr key={r.id}>
                  <td>{idx + 1}</td>
                  <td><b>{r.id}</b></td>
                  <td>{r.date}</td>
                  <td>{r.dept}</td>
                  <td>{r.items}</td>
                  <td>{r.indQty}</td><td>{r.indVal.toFixed(2)}</td>
                  <td>{r.issQty}</td><td>{r.issVal.toFixed(2)}</td>
                  <td>{r.recQty}</td><td>{r.recVal.toFixed(2)}</td>
                  <td>{r.pendQty}</td><td>{r.pendVal.toFixed(2)}</td>
                  <td><span className={`pill ${r.status === "Completed" ? "green" : r.status === "Partial" ? "amber" : "blue"}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-3">
        <div className="erp-card">
          <h4 className="erp-sec-title">Report Information</h4>
          <div className="erp-kv-simple">
            <div><span>Generated By</span><b>Ramesh Kumar (OP Pharmacy)</b></div>
            <div><span>Generated On</span><b>16/05/2026 11:00 AM</b></div>
            <div><span>Report Type</span><b>{subTab}</b></div>
            <div><span>Date Range</span><b>01/05/2026 To 16/06/2026</b></div>
          </div>
        </div>
        <NotesBox value={notes} onChange={setNotes} />
        <div className="erp-card">
          <h4 className="erp-sec-title">Legends</h4>
          <div className="erp-legends">
            <div><span className="pill amber">Partial</span><span>Some items pending / short received</span></div>
            <div><span className="pill green">Completed</span><span>All items received</span></div>
            <div><span className="pill blue">Pending</span><span>Items not issued / not received</span></div>
            <div><span className="pill red">Excess</span><span>Received more than issued quantity</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
