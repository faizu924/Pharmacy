import React from "react";
import {
  Boxes, BriefcaseMedical, Building2, CalendarDays, ChevronRight,
  Edit3, Eye, Hash, Layers, Package, Pill, Plus, Printer,
  QrCode, RefreshCw, Search, Tag, Trash2, Wallet
} from "lucide-react";
import { daysLeft, formatDate, money } from "../data/mockData";

function getStockLabel(m) {
  if (m.stock <= m.min / 2) return { text: "Critical", cls: "badge-critical" };
  if (m.stock <= m.min) return { text: "Low stock", cls: "badge-low" };
  return { text: "In Stock", cls: "badge-instock" };
}

function MedicineBoxGraphic({ medicine }) {
  return (
    <div className="med-box-preview">
      <div className="med-box-3d">
        <div className="med-box-spine" />
        <div className="med-box-front">
          <div className="med-box-top">
            <strong>{medicine.name.split(" ")[0]}</strong>
            <span>{medicine.strength || "650mg"}</span>
          </div>
          <div className="med-box-band">{medicine.type || "Tablet"}</div>
          <div className="med-box-bottom">
            <span className="med-box-logo">BL</span>
            <small>{medicine.packSize || "10 Tabs"}</small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InventoryView({
  medicines,
  query,
  setQuery,
  category,
  setCategory,
  selectedMedicine,
  onSelectMedicine,
  openModal,
  onDeleteMedicine,
  onViewInvoice
}) {
  if (selectedMedicine) {
    const left = daysLeft(selectedMedicine.expiry);
    const badge = getStockLabel(selectedMedicine);
    const history = selectedMedicine.usageHistory || [];

    return (
      <div className="subpage">
        <div className="subpage-header">
          <div className="breadcrumb">
            <button type="button" className="crumb-link" onClick={() => onSelectMedicine(null)}>
              Medicine Inventory
            </button>
            <ChevronRight size={14} />
            <strong>Medicine Details</strong>
          </div>
          <div className="subpage-actions">
            <button type="button" className="btn" onClick={() => openModal("medicine", selectedMedicine)}>
              <Edit3 size={15} /> Edit
            </button>
            <button type="button" className="btn" onClick={() => window.print()}>
              <Printer size={15} /> Print
            </button>
            <button
              type="button"
              className="btn danger-outline"
              onClick={() => {
                onDeleteMedicine(selectedMedicine.id);
                onSelectMedicine(null);
              }}
            >
              <Trash2 size={15} /> Delete
            </button>
          </div>
        </div>

        <section className="panel med-detail-card">
          <MedicineBoxGraphic medicine={selectedMedicine} />

          <div className="med-detail-main">
            <div className="med-detail-title">
              <h2>{selectedMedicine.name}</h2>
              <span className={`pill-badge ${badge.cls}`}>{badge.text}</span>
            </div>
            <p className="med-detail-type">{selectedMedicine.type || "Tablet"}</p>

            <div className="med-attr-list">
              <div>
                <span><CalendarDays size={15} /> Batch no.</span>
                <strong>{selectedMedicine.batch || "—"}</strong>
              </div>
              <div>
                <span><Building2 size={15} /> Manufacturer</span>
                <strong>{selectedMedicine.manufacturer || selectedMedicine.supplier || "Medico Labs Pvt.Ltd."}</strong>
              </div>
              <div>
                <span><Layers size={15} /> Category</span>
                <strong>{selectedMedicine.category}</strong>
              </div>
              <div>
                <span><QrCode size={15} /> HSN Code</span>
                <strong>{selectedMedicine.hsnCode || "30049011"}</strong>
              </div>
            </div>
          </div>

          <div className="med-detail-side">
            <div className="med-attr-list">
              <div>
                <span><CalendarDays size={15} /> Expiry Date</span>
                <div>
                  <strong>{formatDate(selectedMedicine.expiry)}</strong>
                  <small className={`days-left ${left <= 10 ? "red" : left <= 20 ? "amber" : "green"}`}>
                    {left >= 0 ? `${left} days left` : "Expired"}
                  </small>
                </div>
              </div>
              <div>
                <span><Tag size={15} /> Rack no</span>
                <strong>{selectedMedicine.rack || "—"}</strong>
              </div>
              <div>
                <span><Hash size={15} /> M.R.P</span>
                <strong>{money(selectedMedicine.mrp)} / Strip</strong>
              </div>
              <div>
                <span><Wallet size={15} /> Sale Price</span>
                <strong>{money(selectedMedicine.salePrice || selectedMedicine.purchase)} / Strip</strong>
              </div>
              <div>
                <span><Package size={15} /> Pack Size</span>
                <strong>{selectedMedicine.packSize || "10 Tablets / Strip"}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h3>Usage / Prescription History</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {["No", "Patient Name", "UHID", "Reason / Diagnosis", "Quantity Used", "Prescribed By", "Date", "Invoice No", "Action"].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((row, idx) => (
                  <tr key={`${row.invoice}-${idx}`}>
                    <td>{idx + 1}</td>
                    <td>{row.patient}</td>
                    <td>{row.uhid}</td>
                    <td>{row.reason}</td>
                    <td>{row.qty}</td>
                    <td>{row.doctor}</td>
                    <td>{row.date}</td>
                    <td>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onViewInvoice(row.invoice, row.patient)}
                      >
                        {row.invoice}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="icon-btn"
                        title="View usage"
                        onClick={() => onViewInvoice(row.invoice, row.patient)}
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {history.length === 0 && (
              <p className="empty">No dispensing history recorded for this medicine yet.</p>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <>
      <section className="panel toolbar-panel">
        <div className="toolbar inv-toolbar">
          <button type="button" className="btn primary" onClick={() => openModal("medicine")}>
            <Plus size={16} /> Add Medicine
          </button>

          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option>All Categories</option>
            {["Analgesic", "Antibiotic", "Antihistamine", "Supplement", "Diabetes", "Gastro"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <div className="searchbox filled">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search medicine, batch"
            />
          </div>

          <button
            type="button"
            className="icon-btn refresh"
            title="Reset filters"
            onClick={() => {
              setQuery("");
              setCategory("All Categories");
            }}
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </section>

      <section className="panel inventory-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {["Medicine", "Batch", "Rack", "Stock", "Expiry", "Action"].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {medicines.map((m) => {
                const badge = getStockLabel(m);
                const left = daysLeft(m.expiry);
                return (
                  <tr key={m.id}>
                    <td>
                      <div className="medicine-name">
                        <span className="med-bag-icon">
                          <BriefcaseMedical size={15} />
                        </span>
                        <div>
                          <b>{m.name}</b>
                          <small>{m.type}</small>
                        </div>
                      </div>
                    </td>
                    <td>{m.batch}</td>
                    <td>{m.rack}</td>
                    <td>
                      <div className="stock-cell">
                        <b>{m.stock}</b>
                        <span className={`pill-badge ${badge.cls}`}>{badge.text}</span>
                      </div>
                    </td>
                    <td>
                      <div>{formatDate(m.expiry)}</div>
                      <small className={`days-left ${left <= 10 ? "red" : left <= 20 ? "amber" : "green"}`}>
                        {left >= 0 ? `${left} days left` : "Expired"}
                      </small>
                    </td>
                    <td>
                      <div className="actions">
                        <button type="button" title="View details" onClick={() => onSelectMedicine(m)}>
                          <Eye size={15} />
                        </button>
                        <button type="button" title="Edit" onClick={() => openModal("medicine", m)}>
                          <Edit3 size={15} />
                        </button>
                        <button type="button" title="Adjust stock" onClick={() => openModal("adjust", m)}>
                          <Boxes size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {medicines.length === 0 && <p className="empty">No medicines match your search.</p>}
        </div>
      </section>
    </>
  );
}
