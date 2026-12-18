import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight, ArrowUpRight, BarChart3, Check, Edit3, Eye,
  IndianRupee, List, Pill, Plus, ShoppingBag, Trash2, User
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { money, salesChartData } from "../data/mockData";

export function SalesOverviewMiniCard({ period, setPeriod, totalSales }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h3>Sales Overview</h3>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Sales overview filter">
          <option value="Select">Select</option>
          <option value="This week">This week</option>
          <option value="This month">This month</option>
          <option value="This year">This year</option>
        </select>
      </div>
      <div className="mini-kpi-grid">
        <div className="mini-kpi-card">
          <div className="mini-kpi-icon blue"><IndianRupee size={15} /></div>
          <div>
            <small>Total Sales</small>
            <strong>₹ {Number(totalSales || 24500).toLocaleString("en-IN")}</strong>
            <span className="kpi-delta up"><ArrowUpRight size={11} /> 12.5% vs yesterday</span>
          </div>
        </div>
        <div className="mini-kpi-card">
          <div className="mini-kpi-icon amber"><ShoppingBag size={15} /></div>
          <div>
            <small>Total Bills</small>
            <strong>₹ 24,500</strong>
            <span className="kpi-delta up"><ArrowUpRight size={11} /> 8.5% vs yesterday</span>
          </div>
        </div>
        <div className="mini-kpi-card">
          <div className="mini-kpi-icon purple"><BarChart3 size={15} /></div>
          <div>
            <small>Avg Bill Value</small>
            <strong>₹ 437.50</strong>
            <span className="kpi-delta down"><ArrowDownRight size={11} /> 3.4% vs yesterday</span>
          </div>
        </div>
        <div className="mini-kpi-card">
          <div className="mini-kpi-icon green"><List size={15} /></div>
          <div>
            <small>Items sold</small>
            <strong>312</strong>
            <span className="kpi-delta up"><ArrowUpRight size={11} /> 15.3% vs yesterday</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function RecentSalesCard({ bills, onSelectBill, onViewAll }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h3>Recent Sales</h3>
        <button type="button" className="text-btn" onClick={onViewAll}>
          View All
        </button>
      </div>
      <div className="table-wrap">
        <table className="compact-table">
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Patient</th>
              <th>Amount</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bills.slice(0, 6).map((b) => (
              <tr key={b.id} className="clickable-row" onClick={() => onSelectBill(b)}>
                <td><b>{b.id}</b></td>
                <td>{b.patient}</td>
                <td>₹{Number(b.total).toFixed(2)}</td>
                <td>{b.time || "10:30 Am"}</td>
                <td>
                  <span className={`pill-badge ${b.status === "Paid" ? "badge-instock" : "badge-low"}`}>
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function BillingView({
  bills,
  medicines,
  billDraft,
  onClearDraft,
  onCreateBill,
  openModal,
  notify
}) {
  const [patientQuery, setPatientQuery] = useState("Ramesh Kumar · 12345-1");
  const [medSearch, setMedSearch] = useState("");
  const [addQty, setAddQty] = useState(1);
  const [period, setPeriod] = useState("Select");
  const [globalDiscount, setGlobalDiscount] = useState(10);
  const [showAllInvoices, setShowAllInvoices] = useState(false);

  const [invoiceItems, setInvoiceItems] = useState([
    { id: 1, name: "Paracetamol 650mg", type: "Tablet", qty: 10, price: 12.5, discount: 0 },
    { id: 2, name: "Amoxicillin 500mg", type: "Capsule", qty: 15, price: 25.0, discount: 5 },
    { id: 3, name: "Cetirizine 10mg", type: "Tablet", qty: 10, price: 8.0, discount: 0 },
    { id: 4, name: "Vitamins D3 60K", type: "Capsule", qty: 4, price: 45.0, discount: 10 }
  ]);

  useEffect(() => {
    if (!billDraft) return;
    setPatientQuery(
      billDraft.uhid ? `${billDraft.patient} · ${billDraft.uhid}` : billDraft.patient
    );
    setInvoiceItems(billDraft.items || []);
    setGlobalDiscount(0);
    if (onClearDraft) onClearDraft();
  }, [billDraft, onClearDraft]);

  const calcLineTotal = (item) => {
    const gross = Number(item.qty || 0) * Number(item.price || 0);
    return gross * (1 - Number(item.discount || 0) / 100);
  };

  const subTotal = useMemo(
    () => invoiceItems.reduce((sum, it) => sum + calcLineTotal(it), 0),
    [invoiceItems]
  );
  const afterDiscount = subTotal * (1 - Number(globalDiscount || 0) / 100);
  const grandTotal = Math.round(afterDiscount * 1.05);

  const handleAddMedicine = () => {
    const term = medSearch.trim().toLowerCase();
    const match =
      medicines.find((m) => m.name.toLowerCase() === term) ||
      medicines.find((m) => m.name.toLowerCase().includes(term)) ||
      medicines[0];

    if (!match) return;
    setInvoiceItems((old) => [
      ...old,
      {
        id: Date.now(),
        name: match.name,
        type: match.type || "Tablet",
        qty: Math.max(1, Number(addQty || 1)),
        price: Number(match.salePrice || match.mrp || 15),
        discount: 0
      }
    ]);
    setMedSearch("");
    setAddQty(1);
    notify(`Added ${match.name} to invoice`);
  };

  const updateItem = (id, key, val) => {
    setInvoiceItems((old) =>
      old.map((it) => (it.id === id ? { ...it, [key]: Math.max(0, Number(val || 0)) } : it))
    );
  };

  const handleGenerateBill = () => {
    if (invoiceItems.length === 0) {
      notify("Add at least one medicine to generate a bill");
      return;
    }
    const cleanPatient = patientQuery.split("·")[0].trim() || "Walk-in Customer";
    onCreateBill({
      patient: cleanPatient,
      amount: grandTotal,
      items: invoiceItems
    });
    setInvoiceItems([]);
  };

  return (
    <div className="billing-layout">
      <div className="billing-left">
        <div className="billing-top-cards">
          <section className="panel">
            <div className="panel-head">
              <h3><User size={15} /> Patient Information</h3>
            </div>
            <label className="field-label">Patient Name &amp; UHID NO</label>
            <div className="inline-control">
              <input
                className="filled-input"
                value={patientQuery}
                onChange={(e) => setPatientQuery(e.target.value)}
                placeholder="Search patient name or enter new..."
              />
              <button
                type="button"
                className="btn blue-gloss"
                onClick={() => {
                  const name = window.prompt("Enter new patient name:", "Ramesh Kumar");
                  if (name) setPatientQuery(name);
                }}
              >
                <Plus size={14} /> New Patient
              </button>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h3><Pill size={15} /> Add Medicines</h3>
            </div>
            <div className="add-med-row">
              <div className="add-med-search">
                <label className="field-label">Search Medicine</label>
                <input
                  list="billing-med-list"
                  className="filled-input"
                  value={medSearch}
                  onChange={(e) => setMedSearch(e.target.value)}
                  placeholder="Search medicine by name, brand, or..."
                />
                <datalist id="billing-med-list">
                  {medicines.map((m) => (
                    <option key={m.id} value={m.name} />
                  ))}
                </datalist>
              </div>
              <div className="add-med-qty">
                <label className="field-label">Qty</label>
                <input
                  type="number"
                  min="1"
                  className="qty-box"
                  value={addQty}
                  onChange={(e) => setAddQty(e.target.value)}
                />
              </div>
              <button type="button" className="btn green-solid" onClick={handleAddMedicine}>
                <Plus size={14} /> Add Item
              </button>
            </div>
          </section>
        </div>

        <section className="panel invoice-items-panel">
          <div className="panel-head">
            <h3><ShoppingBag size={15} /> Invoice items</h3>
            <button type="button" className="btn coral-gloss" onClick={handleGenerateBill}>
              <Check size={14} /> Generate Bill
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {["No", "Medicine", "Quantity", "Price", "Discount", "Total", "Action"].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoiceItems.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <div className="medicine-name">
                        <div>
                          <b>{item.name}</b>
                          <small>{item.type}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        className="mini-num-input"
                        value={item.qty}
                        onChange={(e) => updateItem(item.id, "qty", e.target.value)}
                      />
                    </td>
                    <td><b>{Number(item.price).toFixed(2)}</b></td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className="mini-num-input"
                        value={item.discount}
                        onChange={(e) => updateItem(item.id, "discount", e.target.value)}
                      />
                    </td>
                    <td><b>{calcLineTotal(item).toFixed(2)}</b></td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="amber-action"
                          title="Edit quantity"
                          onClick={() => updateItem(item.id, "qty", item.qty + 1)}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="red-action"
                          title="Remove item"
                          onClick={() => setInvoiceItems((old) => old.filter((x) => x.id !== item.id))}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {invoiceItems.length === 0 && (
              <p className="empty">No items in current invoice. Add medicines above to create a bill.</p>
            )}
          </div>

          <div className="invoice-summary-bar">
            <span>Sub Total : <b>{Math.round(subTotal)}</b></span>
            <span>
              Discount :{" "}
              <input
                type="number"
                min="0"
                max="100"
                className="inline-pct-input"
                value={globalDiscount}
                onChange={(e) => setGlobalDiscount(Number(e.target.value || 0))}
              />{" "}
              <b>%</b>
            </span>
            <span>GST : <b>5 %</b></span>
            <span>Grand Total : <b>{grandTotal}</b></span>
          </div>
        </section>
      </div>

      <div className="billing-right">
        <SalesOverviewMiniCard
          period={period}
          setPeriod={setPeriod}
          totalSales={24500 + bills.slice(5).reduce((s, b) => s + Number(b.total || 0), 0)}
        />

        <section className="panel">
          <div className="panel-head">
            <h3>Sales Chart</h3>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Sales chart period">
              <option value="Select">Select</option>
              <option value="This week">This week</option>
              <option value="This month">This month</option>
            </select>
          </div>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartData}>
                <defs>
                  <linearGradient id="billingGreenFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#12b981" stopOpacity={0.75} />
                    <stop offset="100%" stopColor="#12b981" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f2" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => (v === 0 ? "0" : `${v / 1000}K`)} width={34} />
                <Tooltip formatter={(v) => money(v)} />
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="#10b981"
                  fill="url(#billingGreenFill)"
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: "#10b981" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <RecentSalesCard
          bills={bills}
          onSelectBill={(b) => openModal("billDetail", b)}
          onViewAll={() => setShowAllInvoices(true)}
        />
      </div>

      {showAllInvoices && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowAllInvoices(false)}>
          <div className="modal">
            <div className="modal-head">
              <h3>All Invoices</h3>
              <button type="button" className="icon-btn" onClick={() => setShowAllInvoices(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Invoice ID", "Patient", "Date", "Time", "Amount", "Status", "Action"].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bills.map((b) => (
                      <tr key={b.id}>
                        <td>{b.id}</td>
                        <td>{b.patient}</td>
                        <td>{b.date}</td>
                        <td>{b.time || "—"}</td>
                        <td>{money(b.total)}</td>
                        <td>
                          <span className={`pill-badge ${b.status === "Paid" ? "badge-instock" : "badge-low"}`}>
                            {b.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="view-btn"
                            onClick={() => {
                              setShowAllInvoices(false);
                              openModal("billDetail", b);
                            }}
                          >
                            <Eye size={14} /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
