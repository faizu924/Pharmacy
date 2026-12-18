import React, { useState } from "react";
import {
  AlertTriangle, ArrowUpRight, BriefcaseMedical, CalendarDays,
  Check, ClipboardList, Eye, Package, Pill, TrendingUp, Wallet, X
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { money, salesChartData } from "../data/mockData";

export function StatusBadge({ value }) {
  const norm = (value || "").toLowerCase();
  const cls =
    norm === "completed" || norm === "complete" || norm === "received" || norm === "paid" || norm === "in stock" || norm === "instock" || norm === "dispensed"
      ? "success"
      : norm === "critical"
      ? "critical"
      : "pending";
  return <span className={`status ${cls}`}>{value}</span>;
}

function ConcentricReportRings() {
  const rings = [
    { r: 58, pct: 68, color: "#df486c" },
    { r: 46, pct: 40, color: "#e8d238" },
    { r: 34, pct: 30, color: "#4e6cd8" },
    { r: 22, pct: 12, color: "#289c60" }
  ];
  return (
    <svg viewBox="0 0 140 140" className="concentric-svg" aria-label="Today Report Chart">
      {rings.map(({ r, pct, color }) => {
        const c = 2 * Math.PI * r;
        const dash = (pct / 100) * c;
        return (
          <g key={r} transform="rotate(-90 70 70)">
            <circle cx="70" cy="70" r={r} fill="none" stroke="#edf2f7" strokeWidth="8" />
            <circle
              cx="70"
              cy="70"
              r={r}
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${c}`}
            />
          </g>
        );
      })}
    </svg>
  );
}

export default function DashboardView({
  medicines,
  prescriptions,
  purchases,
  lowStock,
  expiring,
  sales,
  go,
  openModal,
  onViewPrescription,
  period,
  setPeriod
}) {
  const [inspectRx, setInspectRx] = useState(null);
  const pending = prescriptions.filter((p) => p.status === "Pending").length;
  const totalUnits = medicines.reduce((s, m) => s + Number(m.stock || 0), 0);

  const stats = [
    { label: "Total Medicines", val: totalUnits.toLocaleString("en-IN"), Icon: Pill, color: "teal", tint: "kpi-gloss-lavender", sub: "12.5% from last month", subCls: "sub-green" },
    { label: "Low stocks", val: lowStock.length, Icon: Package, color: "blue", tint: "kpi-gloss-blue", sub: `${lowStock.length} Medicines`, subCls: "sub-red" },
    { label: "Expiring soon", val: expiring.length, Icon: CalendarDays, color: "orange", tint: "kpi-gloss-amber", sub: "Within 30 days", subCls: "sub-amber" },
    { label: "Pending Prescription", val: pending, Icon: ClipboardList, color: "yellow", tint: "kpi-gloss-mint", sub: "8.2 from yesterday", subCls: "sub-green" },
    { label: "Purchased", val: purchases.length, Icon: TrendingUp, color: "bright-blue", tint: "kpi-gloss-rose", sub: "8.2% from last month", subCls: "sub-green" }
  ];

  const reportItems = [
    { label: "Total Purchase", pct: "68% / 100%", amount: 20000, dot: "pink" },
    { label: "Cash Received", pct: "40% / 100%", amount: 10000, dot: "yellow" },
    { label: "Bank Receive", pct: "30% / 100%", amount: 15000, dot: "blue" },
    { label: "Gst", pct: "12% / 100%", amount: 4000, dot: "green" }
  ];

  const alertList = [...lowStock, ...expiring.filter((e) => !lowStock.some((l) => l.id === e.id))].slice(0, 6);

  return (
    <div className="dashboard">
      {/* KPI Glossy Cards */}
      <div className="stats-grid">
        {stats.map(({ label, val, Icon, color, tint, sub, subCls }) => (
          <div className={`stat-card glossy-card ${tint}`} key={label}>
            <div className={`stat-icon ${color}`}>
              <Icon size={19} />
            </div>
            <div>
              <span>{label}</span>
              <strong>{val}</strong>
              <small className={subCls}>
                <ArrowUpRight size={12} />
                {sub}
              </small>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Prescriptions in Glossy Card Grid Format */}
      <section className="panel glossy-card prescriptions-panel">
        <div className="panel-head">
          <h3>Recent Prescriptions</h3>
          <button type="button" className="text-btn glossy-btn" onClick={() => go("Prescriptions")}>
            View All
          </button>
        </div>

        <div className="dash-rx-grid">
          {prescriptions.slice(0, 6).map((p) => {
            const isCompleted = p.status === "Completed" || p.status === "Complete";
            const initials = (p.patient || "P")
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();
            return (
              <div
                key={p.id}
                className={`dash-rx-card glossy-card ${isCompleted ? "is-completed" : "is-pending"}`}
                onClick={() => setInspectRx(p)}
                role="button"
                tabIndex={0}
              >
                <div className="dash-rx-top">
                  <span>{p.time}</span>
                  <span className="dash-dept-tag">{p.dept || "OP"}</span>
                </div>

                <div className="dash-rx-avatar" style={{ color: p.avatarColor || "#1d64d8" }}>
                  {initials}
                </div>

                <strong className="dash-rx-name">{p.patient}</strong>
                <small className="dash-rx-uhid">{p.uhid || "12345-1"}</small>
                <div className="dash-rx-meta">
                  <span>{p.id}</span>
                  <b>{money(p.amount)}</b>
                </div>

                <div className="dash-rx-bottom">
                  <span className={`dash-status-pill ${isCompleted ? "completed" : "pending"}`}>
                    {p.status}
                  </span>
                  <button
                    type="button"
                    className="view-btn glossy-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewPrescription(p);
                    }}
                  >
                    <Eye size={13} /> View
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Middle Row: Stock Alerts (Card Grid) + Sales Overview (Glossy Card) */}
      <div className="two-col">
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>
              <AlertTriangle size={16} className="danger-text" /> Stock Alerts
            </h3>
            <button type="button" className="text-btn glossy-btn" onClick={() => go("Stock Management")}>
              View All
            </button>
          </div>

          <div className="dash-alert-grid">
            {alertList.map((m) => {
              const isLow = m.stock <= m.min;
              return (
                <div
                  className={`dash-alert-card glossy-card ${isLow ? "is-critical" : "is-expiring"}`}
                  key={m.id}
                  onClick={() => go("Stock Management")}
                  role="button"
                  tabIndex={0}
                >
                  <div className="dash-alert-head">
                    <strong>{m.name}</strong>
                    <span className={`dash-alert-pill ${isLow ? "low" : "exp"}`}>
                      {isLow ? "Low Stock" : "Expiring Soon"}
                    </span>
                  </div>
                  <div className="dash-alert-meta">
                    <span>Batch: {m.batch}</span>
                    <b>Stock : {m.stock} {m.unitLabel || "strips"} left</b>
                  </div>
                </div>
              );
            })}
          </div>
          {alertList.length === 0 && <p className="empty">No stock alerts. Inventory looks healthy.</p>}
        </section>

        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>
              <TrendingUp size={16} className="blue-text" /> Sales Overview
            </h3>
            <select
              className="glossy-select"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Sales overview period"
            >
              <option value="Select">Select</option>
              <option value="This week">This week</option>
              <option value="This month">This month</option>
              <option value="This year">This year</option>
            </select>
          </div>
          <div className="sales-overview-card-box">
            <div>
              <h2 className="sales-number">₹ {sales.toLocaleString("en-IN")}</h2>
              <span className="muted">Totals Sales</span>
            </div>
            <p className="growth glossy-pill-inline">
              <ArrowUpRight size={13} /> 12.5% from last month
            </p>
          </div>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartData}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1ca89b" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#1ca89b" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f2" />
                <XAxis dataKey="day" tickLine={false} axisLine={{ stroke: "#89939a" }} />
                <YAxis tickLine={false} axisLine={{ stroke: "#89939a" }} tickFormatter={(v) => (v === 0 ? "0" : `${v / 1000}K`)} width={36} />
                <Tooltip formatter={(v) => money(v)} />
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="#1da995"
                  fill="url(#salesFill)"
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: "#1da995", strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Bottom Row: Quick Action Cards + Today Report Cards */}
      <div className="two-col bottom-grid">
        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>Quick Action</h3>
          </div>
          <div className="quick-actions">
            <button type="button" className="glossy-action-card purple-tint" onClick={() => go("Sales & Billing")}>
              <span className="quick-icon purple">
                <Wallet size={17} />
              </span>
              <span>
                <b>Create Bill</b>
                <small>Generate new invoice</small>
              </span>
            </button>
            <button type="button" className="glossy-action-card green-tint" onClick={() => openModal("medicine")}>
              <span className="quick-icon green">
                <BriefcaseMedical size={17} />
              </span>
              <span>
                <b>Add Medicine</b>
                <small>Add new medicine to inventory</small>
              </span>
            </button>
            <button type="button" className="glossy-action-card blue-tint" onClick={() => go("Stock Management")}>
              <span className="quick-icon blue">
                <Package size={17} />
              </span>
              <span>
                <b>Update Stock</b>
                <small>Update medicine stock</small>
              </span>
            </button>
          </div>
        </section>

        <section className="panel glossy-card">
          <div className="panel-head">
            <h3>Today Report</h3>
            <select
              className="glossy-select"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Today report period"
            >
              <option value="Select">Select</option>
              <option value="This week">This week</option>
              <option value="This month">This month</option>
              <option value="This year">This year</option>
            </select>
          </div>
          <div className="report-mini">
            <div className="donut glossy-donut-card">
              <ConcentricReportRings />
            </div>
            <div className="dash-report-cards">
              <div className="dash-report-total glossy-card">
                <span className="muted">Total Earning</span>
                <strong>{money(49000)}</strong>
              </div>
              <div className="dash-report-grid">
                {reportItems.map((r) => (
                  <div className="dash-report-mini-card glossy-card" key={r.label}>
                    <div className="dash-report-mini-top">
                      <span className="report-dot-label">
                        <i className={`dot-${r.dot}`} />
                        {r.label}
                      </span>
                      <small>{r.pct}</small>
                    </div>
                    <strong>{money(r.amount)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Glossy Detail Popover Card (inspired by uploaded card preview) */}
      {inspectRx && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setInspectRx(null)}>
          <div className="dash-card-popup glossy-card">
            <div className="dash-popup-head">
              <div>
                <strong>{inspectRx.patient}</strong>
                <small>{inspectRx.time} / {inspectRx.date}</small>
              </div>
              <div className="dash-popup-icons">
                <button
                  type="button"
                  className="popup-circle-btn green"
                  title="Open Prescription Details"
                  onClick={() => {
                    const target = inspectRx;
                    setInspectRx(null);
                    onViewPrescription(target);
                  }}
                >
                  <Check size={14} />
                </button>
                <button
                  type="button"
                  className="popup-circle-btn dark"
                  title="Close"
                  onClick={() => setInspectRx(null)}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="dash-popup-rows">
              <div><span>1. Patient Name</span><b>{inspectRx.patient}</b></div>
              <div><span>2. Prescription ID</span><b>{inspectRx.id}</b></div>
              <div><span>3. UHID No</span><b>{inspectRx.uhid || "12345-1"}</b></div>
              <div><span>4. Department</span><b>{inspectRx.dept || "OP"}</b></div>
              <div><span>5. Assigned Doctor</span><b>{inspectRx.doctor}</b></div>
              <div><span>6. Speciality</span><b>{inspectRx.speciality || "General"}</b></div>
              <div><span>7. Total Amount</span><b>{money(inspectRx.amount)}</b></div>
              <div><span>8. Notes</span><b>{inspectRx.notes || "—"}</b></div>
            </div>

            <div className="dash-popup-foot">
              <span>Status: <b>{inspectRx.status}</b></span>
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  const target = inspectRx;
                  setInspectRx(null);
                  onViewPrescription(target);
                }}
              >
                <Eye size={14} /> Full Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
