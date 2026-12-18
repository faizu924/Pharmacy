import React, { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Download, Eye, Package, Pill, TrendingUp } from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { medicineReportData, money, salesChartData } from "../data/mockData";
import { RecentSalesCard, SalesOverviewMiniCard } from "./BillingView";

export default function ReportsView({ medicines, expiring, bills, sales, period, setPeriod, openModal }) {
  const [chartTab, setChartTab] = useState("Sales Chart");
  const [showAllInvoices, setShowAllInvoices] = useState(false);

  const totalUnits = medicines.reduce((s, m) => s + Number(m.stock || 0), 0);

  const handleExport = () => {
    const rows = [
      ["Metric", "Value"],
      ["Total Medicines Stock", totalUnits],
      ["Expiring Medicines", expiring.length],
      ["Total Sales", sales],
      ["Invoices Count", bills.length]
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "bloomlife-report.csv";
    a.click();
  };

  return (
    <div className="reports-layout">
      <div className="reports-left">
        <div className="reports-kpi-3">
          <div className="stat-card">
            <div className="stat-icon teal"><Pill size={19} /></div>
            <div>
              <span>Total Medicines</span>
              <strong>{totalUnits.toLocaleString("en-IN")}</strong>
              <small className="sub-green"><ArrowUpRight size={12} /> 12.5% from last month</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon crimson"><Package size={19} /></div>
            <div>
              <span>Expiry Report</span>
              <strong>{expiring.length || 47}</strong>
              <small className="sub-red"><ArrowDownRight size={12} /> 12.5% from last month</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon sky"><TrendingUp size={19} /></div>
            <div>
              <span>Stock Report</span>
              <strong>{totalUnits.toLocaleString("en-IN")}</strong>
              <small className="sub-green"><ArrowUpRight size={12} /> 12.5% from last month</small>
            </div>
          </div>
        </div>

        <section className="panel medicine-report-panel">
          <div className="panel-head">
            <h3>Medicine Report</h3>
            <div className="subpage-actions">
              <button type="button" className="btn light" onClick={handleExport}>
                <Download size={14} /> Export CSV
              </button>
              <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Medicine report period">
                <option value="Select">Select</option>
                <option value="This week">This week</option>
                <option value="This month">This month</option>
                <option value="This year">This year</option>
              </select>
            </div>
          </div>

          <div className="chart large-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={medicineReportData} margin={{ top: 18, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e9ec" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis domain={[20, 80]} ticks={[20, 40, 60, 80]} tickLine={false} axisLine={false} width={34} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 5, fill: "#ffffff", stroke: "#3b82f6", strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="better-pill-wrap">
            <div className="better-pill">
              <strong>12.5%</strong>
              <span>Better than last month</span>
            </div>
          </div>
        </section>
      </div>

      <div className="reports-right">
        <section className="panel">
          <div className="report-tabs-head">
            <div className="report-mini-tabs">
              {["Sales Chart", "Purchase Chart"].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={chartTab === t ? "active" : ""}
                  onClick={() => setChartTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Chart period">
              <option value="Select">Select</option>
              <option value="This week">This week</option>
              <option value="This month">This month</option>
            </select>
          </div>

          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartData}>
                <defs>
                  <linearGradient id="reportSalesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartTab === "Sales Chart" ? "#b91c1c" : "#159c87"} stopOpacity={0.85} />
                    <stop offset="100%" stopColor={chartTab === "Sales Chart" ? "#b91c1c" : "#159c87"} stopOpacity={0.08} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f2" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => (v === 0 ? "0" : `${v / 1000}K`)} width={34} />
                <Tooltip formatter={(v) => money(v)} />
                <Area
                  type="monotone"
                  dataKey={chartTab === "Sales Chart" ? "v" : "p"}
                  stroke={chartTab === "Sales Chart" ? "#15803d" : "#159c87"}
                  fill="url(#reportSalesGrad)"
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: "#111" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <SalesOverviewMiniCard period={period} setPeriod={setPeriod} totalSales={24500} />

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
              <h3>All Sales Invoices</h3>
              <button type="button" className="icon-btn" onClick={() => setShowAllInvoices(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Invoice ID", "Patient", "Date", "Amount", "Status", "Action"].map((h) => (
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
                        <td>{money(b.total)}</td>
                        <td>{b.status}</td>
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
