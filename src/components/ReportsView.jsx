import React, { useMemo, useState } from "react";
import {
  ArrowDownRight, ArrowUpRight, BarChart3, ChevronLeft, ChevronRight,
  Download, IndianRupee, List, Package, Pill, ShoppingBag, TrendingUp
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList,
  Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import DateRangeFilter, { getDateRangeForFilter, parseRecordDate } from "./DateRangeFilter";
import { daysLeft, formatDate, medicineReportData, money } from "../data/mockData";

const DEFAULT_FILTER = { period: "Month", offset: 0 };

function calcPctDelta(current, previous) {
  if (previous === 0 && current === 0) return { pct: 0, up: true };
  if (previous === 0) return { pct: 100, up: true };
  const diff = ((current - previous) / previous) * 100;
  return { pct: Math.abs(Number(diff.toFixed(1))), up: diff >= 0 };
}

function parseBillDateTime(bill) {
  const d = parseRecordDate(bill.date);
  if (!d) return null;
  if (bill.time) {
    const m = String(bill.time).trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
    if (m) {
      let hr = Number(m[1]);
      const min = Number(m[2]);
      const meridiem = (m[3] || "").toLowerCase();
      if (meridiem === "pm" && hr < 12) hr += 12;
      if (meridiem === "am" && hr === 12) hr = 0;
      d.setHours(hr, min, 0, 0);
    }
  }
  return d;
}

export default function ReportsView({ medicines = [], expiring = [], bills = [], purchases = [], openModal }) {
  // Independent date filters for all sections
  const [medicineFilter, setMedicineFilter] = useState(DEFAULT_FILTER);
  const [stockAnalysisFilter, setStockAnalysisFilter] = useState(DEFAULT_FILTER);
  const [salesChartFilter, setSalesChartFilter] = useState(DEFAULT_FILTER);
  const [salesOverviewFilter, setSalesOverviewFilter] = useState(DEFAULT_FILTER);
  const [recentSalesFilter, setRecentSalesFilter] = useState(DEFAULT_FILTER);

  // Medicine Report state
  const [expiryThreshold, setExpiryThreshold] = useState(30);
  const [showExpiryModal, setShowExpiryModal] = useState(false);

  // Sales Report state
  const [chartTab, setChartTab] = useState("Sales Chart");

  // Recent Sales pagination
  const [recentPage, setRecentPage] = useState(1);
  const PAGE_SIZE = 5;

  const totalUnitsAll = useMemo(
    () => medicines.reduce((s, m) => s + Number(m.stock || 0), 0),
    [medicines]
  );

  // 1. Medicine & Stock Analysis calculations
  const stockAnalysisRange = useMemo(
    () => getDateRangeForFilter(stockAnalysisFilter.period, stockAnalysisFilter.offset),
    [stockAnalysisFilter]
  );

  const filteredMedicines = useMemo(() => {
    return medicines.filter((m) => {
      if (!m.purchaseDate) return true;
      const d = parseRecordDate(m.purchaseDate);
      if (!d) return true;
      return d <= stockAnalysisRange.end;
    });
  }, [medicines, stockAnalysisRange]);

  const expiringInRange = useMemo(() => {
    return filteredMedicines.filter((m) => {
      const d = daysLeft(m.expiry);
      return d >= 0 && d <= expiryThreshold;
    });
  }, [filteredMedicines, expiryThreshold]);

  const availableStockUnits = useMemo(
    () =>
      filteredMedicines
        .filter((m) => Number(m.stock || 0) > 0)
        .reduce((s, m) => s + Number(m.stock || 0), 0),
    [filteredMedicines]
  );

  const medicineBarData = useMemo(
    () => [
      {
        name: "Total Medicines",
        value: filteredMedicines.length,
        color: "#82B9ED",
        key: "total"
      },
      {
        name: "Expiring Medicines",
        value: expiringInRange.length,
        color: "#F8A5A5",
        key: "expiring"
      },
      {
        name: "Available Stock",
        value: availableStockUnits,
        color: "#79CDB4",
        key: "stock"
      }
    ],
    [filteredMedicines.length, expiringInRange.length, availableStockUnits]
  );

  const handleExport = () => {
    const rows = [
      ["Category", "Value", "Period", "Expiry Threshold (Days)"],
      ["Unique Medicines", filteredMedicines.length, stockAnalysisRange.label, expiryThreshold],
      ["Expiring Medicines", expiringInRange.length, stockAnalysisRange.label, expiryThreshold],
      ["Available Stock (Units)", availableStockUnits, stockAnalysisRange.label, expiryThreshold]
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `bloomlife-medicine-report-${medicineFilter.period.toLowerCase()}.csv`;
    a.click();
  };

  // 2. Sales Report Chart data
  const salesChartRange = useMemo(
    () => getDateRangeForFilter(salesChartFilter.period, salesChartFilter.offset),
    [salesChartFilter]
  );

  const salesChartSeries = useMemo(() => {
    const { start, end } = salesChartRange;
    const period = salesChartFilter.period;

    const inRangeBills = bills.filter((b) => {
      const d = parseBillDateTime(b);
      return d && d >= start && d <= end;
    });

    const inRangePurchases = purchases.filter((p) => {
      const d = parseRecordDate(p.date);
      return d && d >= start && d <= end;
    });

    if (period === "Today") {
      const buckets = Array.from({ length: 12 }, (_, idx) => {
        const hr = idx * 2;
        const label = `${String(hr).padStart(2, "0")}:00`;
        return { label, sales: 0, purchases: 0 };
      });
      inRangeBills.forEach((b) => {
        const d = parseBillDateTime(b);
        if (!d) return;
        const idx = Math.min(11, Math.floor(d.getHours() / 2));
        buckets[idx].sales += Number(b.total || 0);
      });
      inRangePurchases.forEach((p) => {
        buckets[5].purchases += Number(p.total || Number(p.qty || 0) * Number(p.unitPrice || 0));
      });
      return buckets;
    }

    if (period === "Week") {
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const buckets = days.map((label) => ({ label, sales: 0, purchases: 0 }));
      inRangeBills.forEach((b) => {
        const d = parseBillDateTime(b);
        if (!d) return;
        const idx = d.getDay() === 0 ? 6 : d.getDay() - 1;
        buckets[idx].sales += Number(b.total || 0);
      });
      inRangePurchases.forEach((p) => {
        const d = parseRecordDate(p.date);
        if (!d) return;
        const idx = d.getDay() === 0 ? 6 : d.getDay() - 1;
        buckets[idx].purchases += Number(p.total || Number(p.qty || 0) * Number(p.unitPrice || 0));
      });
      return buckets;
    }

    if (period === "Month") {
      const buckets = [
        { label: "Wk 1", sales: 0, purchases: 0 },
        { label: "Wk 2", sales: 0, purchases: 0 },
        { label: "Wk 3", sales: 0, purchases: 0 },
        { label: "Wk 4", sales: 0, purchases: 0 },
        { label: "Wk 5", sales: 0, purchases: 0 }
      ];
      inRangeBills.forEach((b) => {
        const d = parseBillDateTime(b);
        if (!d) return;
        const idx = Math.min(4, Math.floor((d.getDate() - 1) / 7));
        buckets[idx].sales += Number(b.total || 0);
      });
      inRangePurchases.forEach((p) => {
        const d = parseRecordDate(p.date);
        if (!d) return;
        const idx = Math.min(4, Math.floor((d.getDate() - 1) / 7));
        buckets[idx].purchases += Number(p.total || Number(p.qty || 0) * Number(p.unitPrice || 0));
      });
      return buckets;
    }

    // Yearly: Jan - Dec
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const buckets = months.map((label) => ({ label, sales: 0, purchases: 0 }));
    inRangeBills.forEach((b) => {
      const d = parseBillDateTime(b);
      if (!d) return;
      buckets[d.getMonth()].sales += Number(b.total || 0);
    });
    inRangePurchases.forEach((p) => {
      const d = parseRecordDate(p.date);
      if (!d) return;
      buckets[d.getMonth()].purchases += Number(p.total || Number(p.qty || 0) * Number(p.unitPrice || 0));
    });
    return buckets;
  }, [bills, purchases, salesChartRange, salesChartFilter.period]);

  // 3. Sales Overview metrics
  const overviewRange = useMemo(
    () => getDateRangeForFilter(salesOverviewFilter.period, salesOverviewFilter.offset),
    [salesOverviewFilter]
  );

  const overviewMetrics = useMemo(() => {
    const calcForRange = (start, end) => {
      const matched = bills.filter((b) => {
        const d = parseBillDateTime(b);
        return d && d >= start && d <= end;
      });
      const totalSales = matched.reduce((s, b) => s + Number(b.total || 0), 0);
      const totalBills = matched.length;
      const avgBill = totalBills > 0 ? totalSales / totalBills : 0;
      const itemsSold = matched.reduce(
        (s, b) => s + (Array.isArray(b.items) ? b.items.reduce((is, it) => is + Number(it.qty || 0), 0) : 0),
        0
      );
      return { totalSales, totalBills, avgBill, itemsSold };
    };

    const curr = calcForRange(overviewRange.start, overviewRange.end);
    const prev = calcForRange(overviewRange.prevStart, overviewRange.prevEnd);

    return {
      curr,
      salesDelta: calcPctDelta(curr.totalSales, prev.totalSales),
      billsDelta: calcPctDelta(curr.totalBills, prev.totalBills),
      avgDelta: calcPctDelta(curr.avgBill, prev.avgBill),
      itemsDelta: calcPctDelta(curr.itemsSold, prev.itemsSold)
    };
  }, [bills, overviewRange]);

  const compareLabel =
    salesOverviewFilter.period === "Today"
      ? "vs prev day"
      : salesOverviewFilter.period === "Week"
      ? "vs prev week"
      : salesOverviewFilter.period === "Month"
      ? "vs prev month"
      : "vs prev year";

  // 4. Recent Sales filtering & pagination
  const recentRange = useMemo(
    () => getDateRangeForFilter(recentSalesFilter.period, recentSalesFilter.offset),
    [recentSalesFilter]
  );

  const normalizedBills = useMemo(() => {
    const todayStr = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
    return bills.map((b) =>
      b.date === "20 May 2025" && /^INV-100[1-5]$/.test(b.id)
        ? { ...b, date: todayStr }
        : b
    );
  }, [bills]);

  const filteredRecentBills = useMemo(() => {
    return normalizedBills.filter((b) => {
      const d = parseBillDateTime(b);
      return d && d >= recentRange.start && d <= recentRange.end;
    });
  }, [normalizedBills, recentRange]);

  const totalRecentPages = Math.max(1, Math.ceil(filteredRecentBills.length / PAGE_SIZE));
  const safeRecentPage = Math.min(recentPage, totalRecentPages);
  const pagedRecentBills = filteredRecentBills.slice(
    (safeRecentPage - 1) * PAGE_SIZE,
    safeRecentPage * PAGE_SIZE
  );

  const handleRecentFilterChange = (next) => {
    setRecentSalesFilter(next);
    setRecentPage(1);
  };

  return (
    <div className="reports-layout">
      <div className="reports-left">
        <div className="reports-kpi-3">
          <div className="stat-card">
            <div className="stat-icon teal"><Pill size={19} /></div>
            <div>
              <span>Total Medicines</span>
              <strong>{totalUnitsAll.toLocaleString("en-IN")}</strong>
              <small className="sub-green"><ArrowUpRight size={12} /> 12.5% from last month</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon crimson"><Package size={19} /></div>
            <div>
              <span>Expiry Report</span>
              <strong>{expiring.length}</strong>
              <small className="sub-red"><ArrowDownRight size={12} /> {expiryThreshold}d threshold</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon sky"><TrendingUp size={19} /></div>
            <div>
              <span>Stock Report</span>
              <strong>{totalUnitsAll.toLocaleString("en-IN")}</strong>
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
              <DateRangeFilter
                value={medicineFilter}
                onChange={setMedicineFilter}
                ariaLabel="Medicine report period"
              />
            </div>
          </div>

          <div className="chart med-line-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={medicineReportData} margin={{ top: 14, right: 20, left: 0, bottom: 6 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e9ec" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis domain={[20, 80]} ticks={[20, 40, 60, 80]} tickLine={false} axisLine={false} width={34} tick={{ fontSize: 11, fill: "#64748b" }} />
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

        <section className="panel medicine-analysis-panel">
          <div className="panel-head">
            <h3>Medicine &amp; Stock Analysis</h3>
            <DateRangeFilter
              value={stockAnalysisFilter}
              onChange={setStockAnalysisFilter}
              ariaLabel="Medicine and stock analysis period"
            />
          </div>

          <div className="med-report-toolbar">
            <label className="med-threshold-control">
              <span>Expiry threshold:</span>
              <input
                type="number"
                min={1}
                max={365}
                value={expiryThreshold}
                onChange={(e) => setExpiryThreshold(Math.max(1, Number(e.target.value) || 30))}
                aria-label="Expiry threshold days"
              />
              <span>days</span>
            </label>
            <button
              type="button"
              className="med-inspect-expiry-btn"
              onClick={() => setShowExpiryModal(true)}
            >
              Inspect Expiring ({expiringInRange.length})
            </button>
          </div>

          <div className="chart med-bar-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={medicineBarData} margin={{ top: 22, right: 20, left: 4, bottom: 6 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e9ec" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis tickLine={false} axisLine={false} width={42} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip
                  cursor={{ fill: "rgba(130, 185, 237, 0.08)" }}
                  formatter={(v) => [Number(v).toLocaleString("en-IN"), "Value"]}
                />
                <Bar
                  dataKey="value"
                  radius={[8, 8, 0, 0]}
                  barSize={52}
                  isAnimationActive={true}
                  onClick={(entry) => {
                    if (entry?.key === "expiring") setShowExpiryModal(true);
                  }}
                >
                  <LabelList
                    dataKey="value"
                    position="top"
                    formatter={(v) => Number(v).toLocaleString("en-IN")}
                    style={{ fontSize: 12, fontWeight: 700, fill: "#1e293b" }}
                  />
                  {medicineBarData.map((entry) => (
                    <Cell
                      key={entry.key}
                      fill={entry.color}
                      style={{ cursor: entry.key === "expiring" ? "pointer" : "default" }}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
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
            <DateRangeFilter
              value={salesChartFilter}
              onChange={setSalesChartFilter}
              ariaLabel="Sales chart period"
            />
          </div>

          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartSeries}>
                <defs>
                  <linearGradient id="reportSalesGreenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#79CDB4" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#79CDB4" stopOpacity={0.05} />
                  </linearGradient>
                  <linearGradient id="reportPurchaseBlueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#82B9ED" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#82B9ED" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f2" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => (v === 0 ? "0" : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v))}
                  width={38}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <Tooltip formatter={(v) => money(v)} />
                <Area
                  type="monotone"
                  dataKey={chartTab === "Sales Chart" ? "sales" : "purchases"}
                  stroke={chartTab === "Sales Chart" ? "#34A88F" : "#4A90E2"}
                  fill={chartTab === "Sales Chart" ? "url(#reportSalesGreenGrad)" : "url(#reportPurchaseBlueGrad)"}
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: chartTab === "Sales Chart" ? "#34A88F" : "#4A90E2" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h3>Sales Overview</h3>
            <DateRangeFilter
              value={salesOverviewFilter}
              onChange={setSalesOverviewFilter}
              ariaLabel="Sales overview period"
            />
          </div>
          <div className="mini-kpi-grid">
            <div className="mini-kpi-card">
              <div className="mini-kpi-icon soft-blue"><IndianRupee size={15} /></div>
              <div>
                <small>Total Sales</small>
                <strong>{money(overviewMetrics.curr.totalSales)}</strong>
                <span className={`kpi-delta ${overviewMetrics.salesDelta.up ? "up" : "down"}`}>
                  {overviewMetrics.salesDelta.up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                  {overviewMetrics.salesDelta.pct}% {compareLabel}
                </span>
              </div>
            </div>
            <div className="mini-kpi-card">
              <div className="mini-kpi-icon soft-mint"><ShoppingBag size={15} /></div>
              <div>
                <small>Total Bills</small>
                <strong>{overviewMetrics.curr.totalBills.toLocaleString("en-IN")}</strong>
                <span className={`kpi-delta ${overviewMetrics.billsDelta.up ? "up" : "down"}`}>
                  {overviewMetrics.billsDelta.up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                  {overviewMetrics.billsDelta.pct}% {compareLabel}
                </span>
              </div>
            </div>
            <div className="mini-kpi-card">
              <div className="mini-kpi-icon soft-blue"><BarChart3 size={15} /></div>
              <div>
                <small>Avg Bill Value</small>
                <strong>{money(overviewMetrics.curr.avgBill)}</strong>
                <span className={`kpi-delta ${overviewMetrics.avgDelta.up ? "up" : "down"}`}>
                  {overviewMetrics.avgDelta.up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                  {overviewMetrics.avgDelta.pct}% {compareLabel}
                </span>
              </div>
            </div>
            <div className="mini-kpi-card">
              <div className="mini-kpi-icon soft-mint"><List size={15} /></div>
              <div>
                <small>Items Sold</small>
                <strong>{overviewMetrics.curr.itemsSold.toLocaleString("en-IN")}</strong>
                <span className={`kpi-delta ${overviewMetrics.itemsDelta.up ? "up" : "down"}`}>
                  {overviewMetrics.itemsDelta.up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                  {overviewMetrics.itemsDelta.pct}% {compareLabel}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h3>Recent Sales</h3>
            <DateRangeFilter
              value={recentSalesFilter}
              onChange={handleRecentFilterChange}
              ariaLabel="Recent sales period"
            />
          </div>
          <div className="table-wrap">
            {pagedRecentBills.length === 0 ? (
              <div className="empty">No sales records found for {recentRange.label}.</div>
            ) : (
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
                  {pagedRecentBills.map((b) => (
                    <tr key={b.id} className="clickable-row" onClick={() => openModal("billDetail", b)}>
                      <td><b>{b.id}</b></td>
                      <td>{b.patient}</td>
                      <td>{money(b.total)}</td>
                      <td>
                        {recentSalesFilter.period !== "Today" && b.date
                          ? `${b.date} · ${b.time || "10:30 Am"}`
                          : b.time || "10:30 Am"}
                      </td>
                      <td>
                        <span className={`pill-badge ${b.status === "Paid" ? "badge-instock" : "badge-low"}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {filteredRecentBills.length > PAGE_SIZE && (
            <div className="compact-pagination">
              <span>
                Page {safeRecentPage} of {totalRecentPages}
              </span>
              <div className="compact-pagination-btns">
                <button
                  type="button"
                  className="cdf-chevron-btn"
                  disabled={safeRecentPage <= 1}
                  onClick={() => setRecentPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous sales page"
                >
                  <ChevronLeft size={13} />
                </button>
                <button
                  type="button"
                  className="cdf-chevron-btn"
                  disabled={safeRecentPage >= totalRecentPages}
                  onClick={() => setRecentPage((p) => Math.min(totalRecentPages, p + 1))}
                  aria-label="Next sales page"
                >
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {showExpiryModal && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowExpiryModal(false)}>
          <div className="modal">
            <div className="modal-head">
              <h3>Expiring Medicines (Within {expiryThreshold} Days)</h3>
              <button type="button" className="icon-btn" onClick={() => setShowExpiryModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {expiringInRange.length === 0 ? (
                <div className="empty">No medicines expiring within {expiryThreshold} days.</div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Medicine Name</th>
                        <th>Batch Number</th>
                        <th>Expiry Date</th>
                        <th>Available Qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expiringInRange.map((m) => (
                        <tr key={m.id}>
                          <td><b>{m.name}</b></td>
                          <td>{m.batch || "—"}</td>
                          <td>{formatDate(m.expiry)}</td>
                          <td>{Number(m.stock || 0).toLocaleString("en-IN")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
