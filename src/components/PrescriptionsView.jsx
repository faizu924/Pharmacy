import React, { useState } from "react";
import {
  BriefcaseMedical, CalendarDays, Check, ChevronRight, ClipboardList,
  Clock, Download, Eye, FileText, Info, PenTool, Pill, Plus,
  Printer, RefreshCw, ScanLine, Search, Trash2, User, X
} from "lucide-react";
import { money } from "../data/mockData";
import bloomLifeLogo from "../assets/bloomlife-logo.png";
import { StatusBadge } from "./DashboardView";

function PatientPortrait({ name, color = "#14836f", size = "sm" }) {
  const initials = (name || "P")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  if (size === "lg") {
    return (
      <div className="patient-photo-card" style={{ background: `linear-gradient(135deg, ${color}22, ${color}44)` }}>
        <div className="patient-photo-avatar" style={{ background: color }}>
          {initials}
        </div>
      </div>
    );
  }
  return (
    <div className="avatar" style={{ background: `${color}18`, color }}>
      {initials}
    </div>
  );
}

function ReportThumbnail({ rx, onScan }) {
  return (
    <div className="report-thumb-box" onClick={onScan} role="button" tabIndex={0}>
      <div className="report-thumb-paper">
        <div className="report-thumb-head">
          <span>TAX INVOICE / RX</span>
          <span>{rx.id}</span>
        </div>
        <div className="report-thumb-meta">
          <span>Patient: {rx.patient}</span>
          <span>Date: {rx.date}</span>
        </div>
        <div className="report-thumb-lines">
          {(rx.items || []).filter((it) => !it.cancelled).slice(0, 3).map((it, i) => (
            <div key={i}>
              <span>{i + 1}. {it.name}</span>
              <span>{it.qty} {it.unit}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PrescriptionsView({
  prescriptions,
  medicines,
  query,
  setQuery,
  tab,
  setTab,
  subView,
  setSubView,
  activeRx,
  setActiveRx,
  onSavePrescription,
  onDispenseItem,
  onCancelItem,
  onDispenseAll,
  onCreateBill,
  notify
}) {
  const [historyTab, setHistoryTab] = useState("Current Prescription");
  const [scanModal, setScanModal] = useState(false);

  // New Prescription form state
  const [form, setForm] = useState({
    uhid: "",
    patient: "",
    age: "",
    gender: "Male",
    phone: "",
    address: "",
    dept: "",
    doctor: "",
    consultationType: "",
    visitType: "",
    date: new Date().toISOString().slice(0, 10),
    time: "11:15",
    followUp: "",
    notes: "",
    additionalNotes: "",
    signed: false
  });
  const [rxItems, setRxItems] = useState([]);

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const addEmptyMedRow = () => {
    const first = medicines[0];
    setRxItems((old) => [
      ...old,
      {
        name: first?.name || "Paracetamol 650mg",
        form: first?.type || "Tablet",
        strength: first?.strength || "650mg",
        qty: 10,
        unit: first?.type || "Tablet",
        duration: "5 Days",
        dosage: "1-0-1 After Food",
        dispensed: false
      }
    ]);
  };

  const updateMedRow = (idx, key, val) => {
    setRxItems((old) =>
      old.map((row, i) => {
        if (i !== idx) return row;
        if (key === "name") {
          const found = medicines.find((m) => m.name === val);
          return {
            ...row,
            name: val,
            form: found?.type || row.form,
            strength: found?.strength || row.strength,
            unit: found?.type || row.unit
          };
        }
        return { ...row, [key]: val };
      })
    );
  };

  const handleSaveNewRx = (e) => {
    e.preventDefault();
    if (!form.uhid.trim() || !form.patient.trim() || !form.doctor) {
      notify("Please fill required Patient UHID, Name, and Doctor fields");
      return;
    }
    const amount = rxItems.reduce((sum, item) => {
      const med = medicines.find((m) => m.name === item.name);
      return sum + (med?.salePrice || med?.mrp || 25) * Number(item.qty || 1);
    }, 0);

    onSavePrescription({
      uhid: form.uhid,
      patient: form.patient,
      age: Number(form.age || 30),
      gender: form.gender,
      phone: form.phone,
      address: form.address,
      dept: form.dept || "OP",
      speciality: form.dept || "General",
      doctor: form.doctor,
      consultationType: form.consultationType || "OPD",
      visitType: form.visitType || "New Visit",
      followUp: form.followUp,
      notes: form.notes || form.additionalNotes,
      items: rxItems,
      amount: amount || 250
    });
    setRxItems([]);
    setSubView("list");
  };

  // Subview: New Prescription (Image 10)
  if (subView === "new") {
    const nextId = `RX - ${1001 + prescriptions.length}`;
    return (
      <form className="subpage" onSubmit={handleSaveNewRx}>
        <div className="subpage-header">
          <div className="breadcrumb">
            <button type="button" className="crumb-link" onClick={() => setSubView("list")}>
              Prescription
            </button>
            <ChevronRight size={14} />
            <strong>New Prescription</strong>
          </div>
          <div className="subpage-actions">
            <button type="button" className="btn" onClick={() => setSubView("list")}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              <FileText size={15} /> Save Prescription
            </button>
          </div>
        </div>

        <section className="panel">
          <div className="panel-head">
            <h3><User size={16} /> Patient Details</h3>
          </div>
          <div className="rx-form-grid-5">
            <label>
              UHID / Patient ID <em>*</em>
              <div className="input-with-icon">
                <input
                  value={form.uhid}
                  onChange={(e) => setField("uhid", e.target.value)}
                  placeholder="Enter UHID or Patient ID"
                  required
                />
                <Search size={14} />
              </div>
            </label>
            <label>
              Patient Name <em>*</em>
              <input
                value={form.patient}
                onChange={(e) => setField("patient", e.target.value)}
                placeholder="Enter patient name"
                required
              />
            </label>
            <label>
              Age <em>*</em>
              <div className="age-group">
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={form.age}
                  onChange={(e) => setField("age", e.target.value)}
                  placeholder="Enter age"
                  required
                />
                <span>Years</span>
              </div>
            </label>
            <label>
              Gender <em>*</em>
              <div className="radio-row">
                {["Male", "Female", "Other"].map((g) => (
                  <label key={g} className="radio-opt">
                    <input
                      type="radio"
                      name="gender"
                      checked={form.gender === g}
                      onChange={() => setField("gender", g)}
                    />
                    <span>{g}</span>
                  </label>
                ))}
              </div>
            </label>
            <label>
              Phone Number
              <input
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="Enter phone number"
              />
            </label>

            <label>
              Address
              <input
                value={form.address}
                onChange={(e) => setField("address", e.target.value)}
                placeholder="Enter address"
              />
            </label>
            <label>
              Department <em>*</em>
              <select value={form.dept} onChange={(e) => setField("dept", e.target.value)} required>
                <option value="">Select Department</option>
                <option value="OP">OP - Outpatient</option>
                <option value="IP">IP - Inpatient</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="General">General Medicine</option>
              </select>
            </label>
            <label>
              Doctor <em>*</em>
              <select value={form.doctor} onChange={(e) => setField("doctor", e.target.value)} required>
                <option value="">Select Doctor</option>
                <option>Dr. Prasanth</option>
                <option>Dr. Smith</option>
                <option>Dr. Karthick</option>
                <option>Dr. Faizul</option>
                <option>Dr. Arun</option>
                <option>Dr. Logesh</option>
              </select>
            </label>
            <label>
              Consultation Type <em>*</em>
              <select
                value={form.consultationType}
                onChange={(e) => setField("consultationType", e.target.value)}
                required
              >
                <option value="">Select Type</option>
                <option>In-Person</option>
                <option>OPD</option>
                <option>IPD</option>
                <option>Teleconsultation</option>
              </select>
            </label>
            <label>
              Visit Type <em>*</em>
              <select value={form.visitType} onChange={(e) => setField("visitType", e.target.value)} required>
                <option value="">Select Visit Type</option>
                <option>New Visit</option>
                <option>Follow-up</option>
                <option>Regular</option>
                <option>Emergency</option>
              </select>
            </label>
          </div>
        </section>

        <div className="rx-mid-split">
          <section className="panel">
            <div className="panel-head">
              <h3><ClipboardList size={16} /> Prescription Details</h3>
            </div>
            <div className="rx-details-fields">
              <label>
                Prescription ID
                <input value={nextId} readOnly className="readonly-input" />
              </label>
              <div className="rx-date-row">
                <label>
                  Prescription Date <em>*</em>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setField("date", e.target.value)}
                    required
                  />
                </label>
                <label>
                  Prescription Time <em>*</em>
                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) => setField("time", e.target.value)}
                    required
                  />
                </label>
                <label>
                  Follow Up Date (Optional)
                  <input
                    type="date"
                    value={form.followUp}
                    onChange={(e) => setField("followUp", e.target.value)}
                  />
                </label>
              </div>
              <label>
                Notes (Optional)
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={(e) => setField("notes", e.target.value)}
                  placeholder="Enter any notes for patient"
                />
              </label>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h3><BriefcaseMedical size={16} /> Medicines</h3>
              <button type="button" className="btn light-outline" onClick={addEmptyMedRow}>
                <Plus size={14} /> Add Medicine
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {["No.", "Medicine Name *", "Form *", "Strength *", "Quantity *", "Unit", "Duration", "Dosage Instructions", "Action"].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rxItems.map((row, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>
                        <select
                          className="tbl-input"
                          value={row.name}
                          onChange={(e) => updateMedRow(idx, "name", e.target.value)}
                        >
                          {medicines.map((m) => (
                            <option key={m.id} value={m.name}>{m.name}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          className="tbl-input sm"
                          value={row.form}
                          onChange={(e) => updateMedRow(idx, "form", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="tbl-input sm"
                          value={row.strength}
                          onChange={(e) => updateMedRow(idx, "strength", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          className="tbl-input xs"
                          value={row.qty}
                          onChange={(e) => updateMedRow(idx, "qty", Number(e.target.value))}
                        />
                      </td>
                      <td>
                        <input
                          className="tbl-input sm"
                          value={row.unit}
                          onChange={(e) => updateMedRow(idx, "unit", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="tbl-input sm"
                          value={row.duration}
                          onChange={(e) => updateMedRow(idx, "duration", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          className="tbl-input"
                          value={row.dosage}
                          onChange={(e) => updateMedRow(idx, "dosage", e.target.value)}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-btn danger-text"
                          onClick={() => setRxItems((old) => old.filter((_, i) => i !== idx))}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rxItems.length === 0 && (
                <div className="empty-med-state">
                  <ClipboardList size={42} strokeWidth={1.3} />
                  <b>No medicines added yet.</b>
                  <span>Click "Add Medicine" to start adding medicines.</span>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="rx-bottom-3">
          <section className="panel">
            <div className="panel-head">
              <h3>Additional Instructions <span className="muted">(Optional)</span></h3>
            </div>
            <textarea
              rows="4"
              className="full-textarea"
              value={form.additionalNotes}
              onChange={(e) => setField("additionalNotes", e.target.value)}
              placeholder="Enter any additional instructions for the patient..."
            />
          </section>

          <section className="panel">
            <div className="panel-head">
              <h3>Doctor Signature <em className="danger-text">*</em></h3>
            </div>
            <div
              className={`signature-box ${form.signed ? "signed" : ""}`}
              onClick={() => setField("signed", true)}
              role="button"
              tabIndex={0}
            >
              <button
                type="button"
                className="icon-btn sig-reset"
                title="Reset signature"
                onClick={(e) => {
                  e.stopPropagation();
                  setField("signed", false);
                }}
              >
                <RefreshCw size={14} />
              </button>
              {form.signed ? (
                <div className="sig-preview">
                  <span>{form.doctor || "Dr. Smith"}</span>
                  <small>Digitally Signed</small>
                </div>
              ) : (
                <div className="sig-placeholder">
                  <PenTool size={18} />
                  <b>Click to Sign</b>
                  <small>or upload signature</small>
                </div>
              )}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h3>Prescription Preview</h3>
            </div>
            <div className="rx-preview-banner">
              <Info size={16} />
              <span>
                {form.patient
                  ? `${nextId} · ${form.patient} · ${rxItems.length} medicine(s) ready to save.`
                  : "Prescription preview will be available here after saving."}
              </span>
            </div>
          </section>
        </div>
      </form>
    );
  }

  // Subview: Patient Profile History (Images 1 & 2)
  if (subView === "patientHistory" && activeRx) {
    const previousRows =
      activeRx.previousPrescriptions && activeRx.previousPrescriptions.length > 0
        ? activeRx.previousPrescriptions
        : [
            {
              id: activeRx.id,
              date: "10 May 2025",
              uhid: activeRx.uhid,
              doctor: activeRx.doctor,
              amount: 1550,
              status: "Complete",
              notes: activeRx.notes || "Take Paracetamol and Amoxicillin"
            },
            {
              id: "RX - 1002",
              date: "05 May 2025",
              uhid: activeRx.uhid,
              doctor: "Dr. Smith",
              amount: 950,
              status: "Complete",
              notes: "Take Paracetamol and Amoxicillin"
            }
          ];

    const currentRows = [
      {
        id: activeRx.id,
        date: activeRx.date,
        uhid: activeRx.uhid,
        doctor: activeRx.doctor,
        amount: activeRx.amount,
        status: activeRx.status === "Completed" ? "Complete" : activeRx.status,
        notes: activeRx.notes || "Take Paracetamol and Amoxicillin"
      }
    ];

    const rows = historyTab === "Current Prescription" ? currentRows : previousRows;

    return (
      <div className="subpage">
        <div className="subpage-header">
          <div className="patient-history-heading">
            <h2>{activeRx.patient}</h2>
            <span>Prescription</span>
          </div>
          <div className="subpage-actions">
            <button type="button" className="btn" onClick={() => setSubView("list")}>
              Back to Prescriptions
            </button>
            <button type="button" className="btn primary" onClick={() => setSubView("detail")}>
              <Eye size={15} /> Prescription Details
            </button>
          </div>
        </div>

        <div className="folder-tabs">
          {["Current Prescription", "Previous Prescription"].map((t) => (
            <button
              key={t}
              type="button"
              className={historyTab === t ? "active" : ""}
              onClick={() => setHistoryTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <section className="panel folder-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {["No", "Prescription ID", "Date", "UHID", "Doctor", "Total Amount", "Status", "Notes"].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr
                    key={`${r.id}-${i}`}
                    className="clickable-row"
                    onClick={() => setSubView("detail", r)}
                  >
                    <td>{i + 1}</td>
                    <td><b>{r.id}</b></td>
                    <td>{r.date}</td>
                    <td>{r.uhid}</td>
                    <td>{r.doctor}</td>
                    <td><b>{money(r.amount)}</b></td>
                    <td><StatusBadge value={r.status} /></td>
                    <td className="notes-col">{r.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  // Subview: Prescription Details (Image 9)
  if (subView === "detail" && activeRx) {
    const currentRx = prescriptions.find((p) => p.id === activeRx.id) || activeRx;
    const items = currentRx.items || [];

    const activeItems = items.filter((it) => !it.cancelled);

    return (
      <div className="subpage">
        <div className="rx-screen-only">
          <div className="subpage-header">
          <div className="breadcrumb">
            <button type="button" className="crumb-link" onClick={() => setSubView("list")}>
              Prescription
            </button>
            <ChevronRight size={14} />
            <strong>Prescription Details</strong>
          </div>
          <div className="subpage-actions">
            <button
              type="button"
              className="btn"
              onClick={() => setSubView("patientHistory")}
            >
              Patient History
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                const text = `${currentRx.id}\nPatient: ${currentRx.patient}\nUHID: ${currentRx.uhid}\nDoctor: ${currentRx.doctor}\nDate: ${currentRx.date}\nMedicines:\n${items.map((i) => `- ${i.name}: ${i.qty} ${i.unit}`).join("\n")}`;
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
                a.download = `${currentRx.id.replace(/\s+/g, "")}.txt`;
                a.click();
                notify("Prescription report downloaded");
              }}
            >
              <Download size={15} /> Download
            </button>
            <button type="button" className="btn" onClick={() => window.print()}>
              <Printer size={15} /> Print
            </button>
            <button type="button" className="btn primary" onClick={() => setSubView("new")}>
              <Plus size={15} /> New Prescription
            </button>
          </div>
        </div>

        <div className="rx-detail-top">
          <section className="panel rx-patient-card">
            <PatientPortrait name={currentRx.patient} color={currentRx.avatarColor} size="lg" />
            <strong>{currentRx.patient}</strong>
            <small>UHID : {currentRx.uhid}</small>
          </section>

          <section className="panel rx-meta-card">
            <div>
              <small>Gender</small>
              <b>{currentRx.gender || "Male"}</b>
            </div>
            <div>
              <small>Doctor</small>
              <b>{currentRx.doctor}</b>
            </div>
            <div>
              <small>Prescription ID</small>
              <b>{currentRx.id}</b>
            </div>
            <div>
              <small>Contact No</small>
              <b>{currentRx.phone || "+91 98765 43210"}</b>
            </div>
            <div>
              <small>Time</small>
              <b>{currentRx.time}</b>
            </div>
            <div>
              <small>Date</small>
              <b>{currentRx.date}</b>
            </div>
          </section>

          <section className="panel rx-report-card">
            <div className="rx-report-head">
              <h3>PrescriptionReport</h3>
              <button type="button" className="scan-link" onClick={() => setScanModal(true)}>
                <ScanLine size={14} /> Scan to check this report
              </button>
            </div>
            <ReportThumbnail rx={currentRx} onScan={() => setScanModal(true)} />
          </section>
        </div>

        <section className="panel">
          <div className="panel-head">
            <h3>
              <span className="med-bag-icon sm"><BriefcaseMedical size={14} /></span>
              Medicines
            </h3>
            <div className="subpage-actions">
              <button type="button" className="btn coral-gloss" onClick={() => onCreateBill(currentRx)}>
                Create Bill
              </button>
              {currentRx.status !== "Completed" && currentRx.status !== "Complete" && (
                <button type="button" className="btn primary" onClick={() => onDispenseAll(currentRx)}>
                  <Check size={14} /> Dispense All
                </button>
              )}
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>NO</th>
                  <th>Medicine</th>
                  <th>Quantity</th>
                  <th>Rack</th>
                  <th>Stock Available</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const isDisp = Boolean(item.dispensed);
                  const isCancelled = Boolean(item.cancelled);
                  const med = medicines.find(
                    (m) => m.name.toLowerCase() === String(item.name || "").toLowerCase()
                  );
                  const stockCount = med ? Number(med.stock || 0) : 0;
                  const stockCls =
                    !med || stockCount === 0
                      ? "red"
                      : stockCount < Number(item.qty || 1) || stockCount <= Number(med.min || 0)
                      ? "amber"
                      : "green";

                  return (
                    <tr key={`${item.name}-${idx}`} className={isCancelled ? "rx-row-cancelled" : ""}>
                      <td>{idx + 1}</td>
                      <td>
                        <div className="medicine-name">
                          <Pill size={16} className="muted-icon" />
                          <div>
                            <b>{item.name}</b>
                            <small>{item.form || item.unit}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <b>{item.qty}</b> <span className="muted">{item.unit}</span>
                      </td>
                      <td>
                        <span className="rack-pill">{med?.rack || "—"}</span>
                      </td>
                      <td>
                        <span className={`stock-avail-pill ${stockCls}`}>
                          {med ? `${stockCount} ${med.unitLabel || "strips"}` : "Not in stock"}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`dot-pill ${
                            isDisp ? "dispensed" : isCancelled ? "cancelled" : "pending"
                          }`}
                        >
                          <i>•</i> {isDisp ? "Dispensed" : isCancelled ? "Cancelled" : "Pending"}
                        </span>
                      </td>
                      <td>
                        <div className="rx-dispense-actions">
                          <button
                            type="button"
                            className={`action-tick-btn ${isDisp ? "active" : ""}`}
                            onClick={() => onDispenseItem(currentRx.id, idx)}
                            title={isDisp ? "Mark Pending" : "Mark Dispensed"}
                            aria-label="Dispense medicine"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            className={`action-cross-btn ${isCancelled ? "active" : ""}`}
                            onClick={() => onCancelItem && onCancelItem(currentRx.id, idx)}
                            title={isCancelled ? "Restore Item" : "Mark Unavailable / Cancel"}
                            aria-label="Cancel medicine"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {items.length === 0 && <p className="empty">No medicines listed on this prescription.</p>}
          </div>
        </section>
        </div>

        {/* Professional A4 Portrait BloomLife Prescription Print Layout */}
        <div className="rx-print-only">
          <div className="rx-print-sheet receipt-sheet">
            <div className="receipt-top-wrap">
              <div className="receipt-top">
                <img src={bloomLifeLogo} alt="BloomLife Hospital" className="receipt-logo-img" />
                <div className="receipt-title-block">
                  <h2>PRESCRIPTION</h2>
                  <div className="receipt-title-bar" />
                </div>
              </div>

              <div className="receipt-meta-grid">
                <div className="receipt-left-col">
                  <div className="receipt-section-block">
                    <h5>PATIENT DETAILS</h5>
                    <strong>{currentRx.patient}</strong>
                    <p>UHID: {currentRx.uhid || "—"}</p>
                    <p>
                      {currentRx.age ? `Age: ${currentRx.age} Yrs · ` : ""}
                      Gender: {currentRx.gender || "Male"}
                    </p>
                    <p>{currentRx.address || "24 MG Road, Chennai"}</p>
                    <p>{currentRx.phone || "+91 98765 43210"}</p>
                  </div>

                  <div className="receipt-section-block receipt-hospital-block">
                    <h5>YOUR HOSPITAL</h5>
                    <strong>BloomLife Hospital Pharmacy</strong>
                    <p>123, Health City Road</p>
                    <p>Nungambakkam, Chennai - 600034</p>
                    <p>+91 44 1234 5678</p>
                    <p>info@bloomlifehospital.com</p>
                  </div>
                </div>

                <div className="receipt-right-col">
                  <div className="receipt-info-card">
                    <div className="receipt-kv-list">
                      <div>
                        <span>Prescription ID</span>
                        <b>: {currentRx.id}</b>
                      </div>
                      <div>
                        <span>Department</span>
                        <b>: {currentRx.dept || "OP"} · {currentRx.speciality || "General"}</b>
                      </div>
                      <div>
                        <span>Doctor</span>
                        <b>: {currentRx.doctor}</b>
                      </div>
                      <div>
                        <span>Date &amp; Time</span>
                        <b>: {currentRx.date}, {currentRx.time}</b>
                      </div>
                    </div>
                  </div>
                  <div className="receipt-magenta-line" />
                </div>
              </div>
            </div>

            <div className="receipt-middle-wrap">
              <h4 className="inv-print-med-heading">PRESCRIBED MEDICINES</h4>

              <table className="rx-print-table receipt-table">
                <colgroup>
                  <col style={{ width: "44px" }} />
                  <col />
                  <col style={{ width: "92px" }} />
                  <col style={{ width: "70px" }} />
                  <col style={{ width: "130px" }} />
                  <col style={{ width: "74px" }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className="col-center">No</th>
                    <th className="col-left">Medicine</th>
                    <th className="col-center">Qty</th>
                    <th className="col-center">Rack</th>
                    <th className="col-left">Dosage</th>
                    <th className="col-center">Check</th>
                  </tr>
                </thead>
                <tbody>
                  {activeItems.map((item, idx) => {
                    const med = medicines.find(
                      (m) => m.name.toLowerCase() === String(item.name || "").toLowerCase()
                    );
                    return (
                      <tr key={`${item.name}-${idx}`}>
                        <td className="col-center">{idx + 1}</td>
                        <td className="col-left">
                          <b>{item.name}</b>
                          <span className="inv-print-type">
                            {item.form || item.unit ? ` (${item.form || item.unit})` : ""}
                          </span>
                        </td>
                        <td className="col-center">{item.qty} {item.unit}</td>
                        <td className="col-center">{med?.rack || "—"}</td>
                        <td className="col-left">{item.dosage || "As directed"}</td>
                        <td className="col-center">
                          <span className="rx-tick-box" />
                        </td>
                      </tr>
                    );
                  })}
                  {activeItems.length === 0 && (
                    <tr>
                      <td colSpan={6} className="col-center" style={{ color: "#64748b" }}>
                        No active medicines listed.
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={5} className="receipt-total-label">TOTAL PRESCRIBED MEDICINES</td>
                    <td className="receipt-total-val col-center">{activeItems.length}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="receipt-bottom-wrap">
              <div className="receipt-bottom-grid">
                <div className="receipt-section-block">
                  <h5>DOCTOR NOTES &amp; GUIDELINES</h5>
                  <p className="rx-note-highlight">{currentRx.notes || "Take medicines as prescribed by the physician."}</p>
                  <ul className="receipt-terms-list" style={{ marginTop: 8 }}>
                    <li>Verify UHID and patient identity prior to medicine collection.</li>
                    <li>Confirm rack availability and check each collected item above.</li>
                  </ul>
                </div>

                <div className="inv-sign-row">
                  <div className="receipt-signatory">
                    <div className="receipt-sig-spacer" />
                    <div className="receipt-sig-line" />
                    <strong>Pharmacist Signature</strong>
                    <small>BloomLife Hospital Pharmacy</small>
                  </div>
                  <div className="receipt-signatory">
                    <div className="receipt-sig-spacer" />
                    <div className="receipt-sig-line" />
                    <strong>Nurse Signature</strong>
                    <small>Collected &amp; Verified</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {scanModal && (
          <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setScanModal(false)}>
            <div className="modal" style={{ maxWidth: 560 }}>
              <div className="modal-head">
                <h3>Scanned Prescription Report — {currentRx.id}</h3>
                <button type="button" className="icon-btn" onClick={() => setScanModal(false)}>×</button>
              </div>
              <div className="modal-body">
                <p className="muted">Verified digital copy for {currentRx.patient} (UHID: {currentRx.uhid})</p>
                <div className="scanned-doc">
                  <h4>BloomLife Hospital Pharmacy</h4>
                  <p>Doctor: {currentRx.doctor} · Date: {currentRx.date}</p>
                  <hr />
                  {items.filter((it) => !it.cancelled).map((it, idx) => (
                    <div className="item-row" key={idx}>
                      <span>{idx + 1}. {it.name} ({it.dosage || "As directed"})</span>
                      <b>{it.qty} {it.unit}</b>
                    </div>
                  ))}
                  <div className="item-row">
                    <span>Total Medicines</span>
                    <b>{items.filter((it) => !it.cancelled).length} items</b>
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn primary" onClick={() => setScanModal(false)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Main List View (Image 7)
  return (
    <section className="panel">
      <div className="tabs">
        {["All Patients", "Upcoming", "Completed"].map((t) => (
          <button
            type="button"
            className={tab === t ? "selected" : ""}
            onClick={() => setTab(t)}
            key={t}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <div className="searchbox filled">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patient, UHID or prescription..."
          />
        </div>
      </div>

      <div className="rx-list">
        {prescriptions.map((p) => (
          <div className="rx-card" key={p.id}>
            <PatientPortrait name={p.patient} color={p.avatarColor} />
            <div>
              <small>Name</small>
              <b>{p.patient}</b>
            </div>
            <div>
              <small>UHID</small>
              <b>{p.uhid || "—"}</b>
            </div>
            <div>
              <small>Date</small>
              <b>{p.date}</b>
            </div>
            <div>
              <small>Prescription ID</small>
              <b>{p.id}</b>
            </div>
            <div>
              <small>Doctor</small>
              <b>{p.doctor || "Dr. Smith"}</b>
            </div>
            <div>
              <small>Status</small>
              <StatusBadge value={p.status} />
            </div>
            <div className="rx-actions">
              <button
                type="button"
                className="btn light"
                onClick={() => setSubView("patientHistory", p)}
              >
                <Eye size={14} /> View Profile
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setSubView("detail", p)}
              >
                Details
              </button>
            </div>
          </div>
        ))}
        {prescriptions.length === 0 && <p className="empty">No prescriptions found.</p>}
      </div>
    </section>
  );
}
