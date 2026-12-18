import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Bell,
  Boxes,
  Calendar,
  Eye,
  FileSpreadsheet,
  Hourglass,
  Package,
  PieChart,
  Plus,
  Printer,
  RotateCcw,
  Search
} from "lucide-react";
import { daysLeft } from "../../data/mockData";
import {
  DonutChartCard,
  HorizontalBarsCard,
  KpiStrip,
  ModHeader,
  ReportExportButtons,
  VerticalBarsCard,
  exportToCsv
} from "./InventoryShared";

const TOP5_DEFAULT = [
  { label: "Paracetamol 650", value: 7650, color: "#ef4444" },
  { label: "Amoxicillin 500", value: 5980, color: "#f97316" },
  { label: "Azithromycin 250", value: 4800, color: "#2563eb" },
  { label: "Pantoprazole 40 mg", value: 3735, color: "#a855f7" },
  { label: "Cetirizine Syrup", value: 2496, color: "#22c55e" }
];

const DEPT_STOCK_ROWS = [
  { dept: "General Medicine", locs: "4 Location", total: 820, inStock: 792, out: 18, qty: 28450, val: 425456, avg: 519.15, updated: "16 May 2026 10:20 AM" },
  { dept: "Cardiology", locs: "3 Location", total: 420, inStock: 398, out: 25, qty: 18240, val: 325786, avg: 325.1, updated: "16 May 2026 10:20 AM" },
  { dept: "Pediatrics", locs: "2 Location", total: 365, inStock: 240, out: 28, qty: 12850, val: 325786, avg: 325.1, updated: "16 May 2026 10:20 AM" },
  { dept: "Surgery", locs: "2 Location", total: 285, inStock: 210, out: 89, qty: 8850, val: 228256, avg: 587.1, updated: "16 May 2026 10:20 AM" },
  { dept: "Gynaecology", locs: "1 Location", total: 285, inStock: 285, out: 2, qty: 5650, val: 128256, avg: 345.15, updated: "16 May 2026 10:20 AM" }
];

export function DeptStockStatusView({ onBack, onNotify }) {
  const [dept, setDept] = useState("All Department");
  const [search, setSearch] = useState("");
  const rows = useMemo(
    () =>
      DEPT_STOCK_ROWS.filter(
        (r) =>
          (dept === "All Department" || r.dept === dept) &&
          (!search.trim() || r.dept.toLowerCase().includes(search.toLowerCase()))
      ),
    [dept, search]
  );

  const doExcel = () => {
    exportToCsv(
      "dept-stock-status.csv",
      ["Department", "Total Items", "In Stock", "Out of Stock", "Stock Qty", "Stock Value", "Avg Value/Item"],
      rows.map((r) => [r.dept, r.total, r.inStock, r.out, r.qty, r.val, r.avg])
    );
    onNotify?.("Exported Dept Wise Stock Status CSV");
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Dept wise stock status"
        onBack={onBack}
        title="Dept wise stock status"
        rightActions={<ReportExportButtons onExcel={doExcel} onPdf={() => window.print()} onRefresh={() => onNotify?.("Stock status refreshed")} />}
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">Filter Criteria</h4>
        <div className="erp-fields-5-action">
          <label>
            <span>Department</span>
            <select value={dept} onChange={(e) => setDept(e.target.value)}>
              <option>All Department</option>
              {DEPT_STOCK_ROWS.map((r) => <option key={r.dept}>{r.dept}</option>)}
            </select>
          </label>
          <label><span>Location</span><select><option>All Locations</option><option>Main Store</option></select></label>
          <label><span>Item Category</span><select><option>All Categories</option><option>Tablets</option><option>Syrup</option></select></label>
          <label><span>Status</span><select><option>All</option><option>In Stock</option><option>Low Stock</option></select></label>
          <label><span>Item</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search item..." /></label>
          <div className="erp-filter-btns">
            <button type="button" className="erp-btn-green" onClick={() => onNotify?.("Filter applied")}><Search size={13} /> Search</button>
            <button type="button" className="erp-btn-outline" onClick={() => { setDept("All Department"); setSearch(""); }}><RotateCcw size={13} /> Reset</button>
          </div>
        </div>
      </div>

      <KpiStrip
        items={[
          { label: "Total Departments", value: "12", tone: "pink", icon: Calendar },
          { label: "Total Items", value: "12,485", tone: "amber", icon: Package },
          { label: "Total Stock Quantity", value: "1,24,250", tone: "purple", icon: Hourglass },
          { label: "Total Stock Value", value: "15,46,230.00", tone: "amber", icon: AlertTriangle },
          { label: "Out of Stock Items", value: "45", tone: "blue", icon: Calendar }
        ]}
      />

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Department Stock Overview</h4>
          <div className="actions">
            <button type="button" className="erp-btn-excel sm" onClick={doExcel}><FileSpreadsheet size={13} /> Export to Excel</button>
            <button type="button" className="erp-btn-pdf sm" onClick={() => window.print()}><Printer size={13} /> Export to PDF</button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>S. No.</th><th>Department</th><th>Total Items</th><th>In Stock Items</th><th>Out Stock Items</th><th>Stock Qty</th><th>Stock Value (₹)</th><th>Avg Stock Value / Item</th><th>Last Updates</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={r.dept}>
                  <td>{idx + 1}</td>
                  <td><b>{r.dept}</b><div className="med-form-sub">({r.locs})</div></td>
                  <td>{r.total}</td>
                  <td>{r.inStock}</td>
                  <td>{r.out}</td>
                  <td>{r.qty.toLocaleString("en-IN")}</td>
                  <td>{r.val.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  <td>{r.avg.toFixed(2)}</td>
                  <td>{r.updated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-3">
        <DonutChartCard
          title="Movement Status Summary"
          centerValue="32"
          centerLabel="Total Item"
          segments={[
            { label: "< 30 Days", value: 8, color: "#ef4444", display: "8 (25.00%)" },
            { label: "31 - 60 Days", value: 14, color: "#f59e0b", display: "14 (43.75%)" },
            { label: "61 - 90 Days", value: 10, color: "#3b82f6", display: "10 (31.25%)" }
          ]}
        />
        <VerticalBarsCard
          title="Stock Quantity by Department (UOM)"
          items={[
            { label: "Gen Med", shortLabel: "28.5K", value: 28500 },
            { label: "Cardio", shortLabel: "18.2K", value: 18240 },
            { label: "Pedia", shortLabel: "12.9K", value: 12850 },
            { label: "Surgery", shortLabel: "10.6K", value: 10600 },
            { label: "Ortho", shortLabel: "9.8K", value: 9800 }
          ]}
        />
        <HorizontalBarsCard title="Top 5 Fast Moving Items" items={TOP5_DEFAULT} />
      </div>
    </div>
  );
}

export function ShortExpiryItemsView({ medicines, onOpenSupplierReturn, onBack, onNotify }) {
  const [withinDays, setWithinDays] = useState(90);
  const [deptFilter, setDeptFilter] = useState("All Department");
  const [search, setSearch] = useState("");

  const liveShortItems = useMemo(() => {
    const base = [
      { name: "Paracetamol 650", batch: "B240101", dept: "General Medicine", loc: "Central Store - Main", exp: "25 May 2026", uom: "Strip", pack: "10*10", mrp: 15, val: 4800, days: 28 },
      { name: "Amoxicillin 500 mg Tab", batch: "B240178", dept: "General Medicine", loc: "Central Store - Shelf 1", exp: "25 May 2026", uom: "Strip", pack: "10*10", mrp: 28.5, val: 5985, days: 29 },
      { name: "Azithromycin 250", batch: "B240105", dept: "Pediatrics", loc: "Central Store - Shelf 2", exp: "18 Jun 2026", uom: "Strip", pack: "10*6", mrp: 42.5, val: 7560, days: 45 },
      { name: "Amoxicillin Syrup", batch: "B240175", dept: "Pediatrics", loc: "Pediatrics Store", exp: "22 Jun 2026", uom: "Bottle", pack: "60 ml", mrp: 26.5, val: 2465, days: 55 },
      { name: "Ranitidine 150", batch: "B240176", dept: "General Medicine", loc: "Central Store - Shelf 1", exp: "15 Jul 2026", uom: "Strip", pack: "10*10", mrp: 45.5, val: 4165, days: 78 }
    ];
    const fromMed = medicines
      .map((m) => ({
        name: m.name,
        batch: m.batch,
        dept: "OP Pharmacy",
        loc: `Rack ${m.rack || "R-1"}`,
        exp: m.expiry,
        uom: m.category || "Strip",
        pack: "10*10",
        mrp: Number(m.mrp || 20),
        val: Number(m.stock || 0) * Number(m.purchase || 10),
        days: Math.max(1, daysLeft(m.expiry))
      }))
      .filter((x) => x.days <= 180);

    return [...fromMed, ...base].filter(
      (r) =>
        r.days <= Number(withinDays) &&
        (deptFilter === "All Department" || r.dept === deptFilter) &&
        (!search.trim() || r.name.toLowerCase().includes(search.toLowerCase()))
    );
  }, [medicines, withinDays, deptFilter, search]);

  const doExcel = () => {
    exportToCsv(
      "short-expiry-items.csv",
      ["Item Name", "Batch", "Department", "Location", "Exp Date", "MRP", "Stock Value", "Days Left"],
      liveShortItems.map((i) => [i.name, i.batch, i.dept, i.loc, i.exp, i.mrp, i.val, i.days])
    );
    onNotify?.("Exported Short Expiry report CSV");
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Short Expiry Items"
        onBack={onBack}
        title="Short Expiry Items"
        rightActions={<ReportExportButtons onExcel={doExcel} onPdf={() => window.print()} onRefresh={() => onNotify?.("Short expiry check refreshed")} />}
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">Filter Criteria</h4>
        <div className="erp-fields-5-action">
          <label>
            <span>Expiry within</span>
            <select value={withinDays} onChange={(e) => setWithinDays(Number(e.target.value))}>
              <option value={30}>30 Days</option>
              <option value={60}>60 Days</option>
              <option value={90}>90 Days</option>
              <option value={180}>180 Days</option>
            </select>
          </label>
          <label><span>From Date</span><input type="date" defaultValue="2026-05-16" /></label>
          <label><span>To Date</span><input type="date" defaultValue="2026-06-16" /></label>
          <label>
            <span>Department</span>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option>All Department</option>
              <option>General Medicine</option>
              <option>Pediatrics</option>
              <option>OP Pharmacy</option>
            </select>
          </label>
          <label><span>Item</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search item..." /></label>
          <div className="erp-filter-btns">
            <button type="button" className="erp-btn-green" onClick={() => onNotify?.(`${liveShortItems.length} expiring items found`)}><Search size={13} /> Search</button>
            <button type="button" className="erp-btn-outline" onClick={() => { setWithinDays(90); setDeptFilter("All Department"); setSearch(""); }}><RotateCcw size={13} /> Reset</button>
          </div>
        </div>
      </div>

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Short Expiry Stock List</h4>
          <div className="actions">
            <button type="button" className="erp-btn-excel sm" onClick={doExcel}><FileSpreadsheet size={13} /> Export to Excel</button>
            <button type="button" className="erp-btn-pdf sm" onClick={() => window.print()}><Printer size={13} /> Export to PDF</button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>S. No.</th><th>Item Name</th><th>Department</th><th>Location</th><th>Exp Date<em>*</em></th><th>UOM</th><th>Pack Size</th><th>MRP (₹)</th><th>Stock Value (₹)</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {liveShortItems.map((r, idx) => (
                <tr key={`${r.name}-${idx}`}>
                  <td>{idx + 1}</td>
                  <td><b>{r.name}</b><div className="med-form-sub">({r.batch})</div></td>
                  <td>{r.dept}</td>
                  <td>{r.loc}</td>
                  <td>{r.exp}</td>
                  <td>{r.uom}</td>
                  <td>{r.pack}</td>
                  <td>{Number(r.mrp).toFixed(2)}</td>
                  <td>{Number(r.val).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  <td>
                    <span className={`pill ${r.days <= 30 ? "red" : r.days <= 60 ? "amber" : "blue"}`}>
                      {r.days <= 30 ? `${r.days} Days` : r.days <= 60 ? "31 - 60 Days" : "61 - 90 Days"}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="icon-btn" title="Return to Supplier" onClick={onOpenSupplierReturn}>
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-3">
        <DonutChartCard
          title="Expiry Bucket Summary"
          centerValue="32"
          centerLabel="Total Item"
          segments={[
            { label: "< 30 Days", value: 8, color: "#ef4444", display: "8 (25.00%)" },
            { label: "31 - 60 Days", value: 14, color: "#f59e0b", display: "14 (43.75%)" },
            { label: "61 - 90 Days", value: 10, color: "#3b82f6", display: "10 (31.25%)" }
          ]}
        />
        <HorizontalBarsCard
          title="Expiry Value by Item"
          items={[
            { label: "Azithromycin 250", value: 7650, color: "#ef4444" },
            { label: "Amoxicillin", value: 5980, color: "#f97316" },
            { label: "Paracetamol", value: 4800, color: "#2563eb" },
            { label: "Diclofenac Gel", value: 3735, color: "#a855f7" },
            { label: "Cetirizine Syrup", value: 2496, color: "#22c55e" }
          ]}
        />
        <div className="erp-card">
          <h4 className="erp-sec-title">Action</h4>
          <div className="erp-action-stack">
            <button type="button" className="erp-qa-tile" onClick={() => onNotify?.("Short expiry alert sent to Pharmacy Store & Purchase team")}>
              <div><b><Bell size={14} /> Generate Short Expiry Alert</b><small>Send alert to concerned user</small></div>
            </button>
            <button type="button" className="erp-qa-tile" onClick={doExcel}>
              <div><b><FileSpreadsheet size={14} /> Export Short Expiry Report</b><small>Export current data to excel</small></div>
            </button>
            <button type="button" className="erp-qa-tile" onClick={() => window.print()}>
              <div><b><Printer size={14} /> Print Short Expiry Report</b><small>Print current report</small></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FastSlowNonMovingView({ defaultFilter = "All", onBack, onNotify }) {
  const [statusFilter, setStatusFilter] = useState(defaultFilter);
  const [search, setSearch] = useState("");

  const movementRows = [
    { name: "Paracetamol 650", code: "B240101", dept: "General Medicine", loc: "Central Store - Main", uom: "Strip", qty: 2880, cons: 2880, avg: 960, days: 1, status: "Fast Moving", last: "15 May 2026" },
    { name: "Amoxicillin 500 mg Tab", code: "B240178", dept: "General Medicine", loc: "Central Store - Shelf 1", uom: "Strip", qty: 1260, cons: 1260, avg: 420, days: 75, status: "Slow Moving", last: "16 May 2026" },
    { name: "Azithromycin 250", code: "B240105", dept: "Pediatrics", loc: "Central Store - Shelf 2", uom: "Strip", qty: 720, cons: 720, avg: 180, days: 1, status: "Moderate Moving", last: "15 May 2026" },
    { name: "Amoxicillin Syrup", code: "B240175", dept: "Pediatrics", loc: "Pediatrics Store", uom: "Bottle", qty: 180, cons: 20, avg: 6, days: 94, status: "Non Moving", last: "15 Feb 2026" },
    { name: "Ranitidine 150", code: "B240176", dept: "General Medicine", loc: "Central Store - Shelf 1", uom: "Strip", qty: 80, cons: 0, avg: 0, days: 112, status: "Non Moving", last: "24 Jan 2026" }
  ];

  const nonMovingRows = [
    { code: "ITEM-0123", name: "Ranitidine 150", stock: 80, last: "01/05/2026", days: 76, exp: "31/12/2026", batch: "B2405", sup: "Medplus Pharma Ltd.", val: 2496, action: "Transfer Stock", tone: "amber" },
    { code: "ITEM-0124", name: "Cetirizine 10mg Tab", stock: 55, last: "01/04/2026", days: 85, exp: "31/12/2026", batch: "B2445", sup: "Medplus Pharma Ltd.", val: 1676, action: "Return Stock", tone: "red" },
    { code: "ITEM-01104", name: "Ibuprofen 400mg", stock: 40, last: "-----", days: ">90", exp: "31/12/2026", batch: "B2445", sup: "Sun Pharma", val: 1240, action: "Clearance Sale", tone: "blue" },
    { code: "ITEM-01484", name: "Diclofenac 50mg", stock: 30, last: "-----", days: ">90", exp: "31/12/2026", batch: "B2458", sup: "Sun Pharma", val: 920, action: "Write Off", tone: "purple" }
  ];

  const filtered = movementRows.filter(
    (r) =>
      (statusFilter === "All" || r.status === statusFilter) &&
      (!search.trim() || r.name.toLowerCase().includes(search.toLowerCase()) || r.code.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Fast / Slow / Non Moving Items"
        onBack={onBack}
        title="Fast / Slow / Non Moving Items"
        rightActions={
          <ReportExportButtons
            onExcel={() => {
              exportToCsv("fast-slow-nonmoving.csv", ["Item", "Dept", "Stock", "Consumption", "Status"], filtered.map((r) => [r.name, r.dept, r.qty, r.cons, r.status]));
              onNotify?.("Movement analysis exported to CSV");
            }}
            onPdf={() => window.print()}
            onRefresh={() => onNotify?.("Movement analytics recalculated")}
          />
        }
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">Filter Criteria</h4>
        <div className="erp-fields-5-action">
          <label><span>Analysis Period</span><select><option>Last 90 Days</option><option>Last 30 Days</option></select></label>
          <label><span>From Date</span><input type="date" defaultValue="2026-05-16" /></label>
          <label><span>To Date</span><input type="date" defaultValue="2026-06-16" /></label>
          <label>
            <span>Movement Type</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Movements</option>
              <option>Fast Moving</option>
              <option>Moderate Moving</option>
              <option>Slow Moving</option>
              <option>Non Moving</option>
            </select>
          </label>
          <label><span>Search Item</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by item code / name" /></label>
          <div className="erp-filter-btns">
            <button type="button" className="erp-btn-green" onClick={() => onNotify?.(`Filtered ${filtered.length} items`)}><Search size={13} /> Search</button>
            <button type="button" className="erp-btn-outline" onClick={() => { setStatusFilter("All"); setSearch(""); }}><RotateCcw size={13} /> Reset</button>
          </div>
        </div>
      </div>

      <KpiStrip
        items={[
          { label: "Fast Moving Item", value: "162", tone: "green", icon: ArrowLeftRight, subLeft: "₹18,75,430", subRight: "12.45/Mo" },
          { label: "Moderate Moving Item", value: "256", tone: "amber", icon: Package, subLeft: "₹15,42,680", subRight: "4.32/Mo" },
          { label: "Slow Moving Items", value: "186", tone: "purple", icon: Hourglass, subLeft: "₹9,81,250", subRight: "1.28/Mo" },
          { label: "Non-Moving Items", value: "78", tone: "pink", icon: AlertTriangle, subLeft: "₹6,35,780", subRight: "> 90 Days" },
          { label: "Total Items Analyzed", value: "682", tone: "blue", icon: PieChart, subLeft: "₹50,35,140", subRight: "100%" }
        ]}
      />

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Movement Analysis</h4>
        </div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>S. No.</th><th>Item Name</th><th>Department</th><th>Location</th><th>UOM</th><th>Stock Qty</th><th>Consumption (90d)</th><th>Avg Monthly Issue</th><th>Days Since Movement</th><th>Movement Status</th><th>Last Movement Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, idx) => (
                <tr key={r.code}>
                  <td>{idx + 1}</td>
                  <td><b>{r.name}</b><div className="med-form-sub">({r.code})</div></td>
                  <td>{r.dept}</td>
                  <td>{r.loc}</td>
                  <td>{r.uom}</td>
                  <td>{r.qty}</td>
                  <td>{r.cons}</td>
                  <td>{r.avg}</td>
                  <td>{r.days}</td>
                  <td><span className={`pill ${r.status === "Fast Moving" ? "green" : r.status === "Slow Moving" ? "amber" : r.status === "Moderate Moving" ? "blue" : "red"}`}>{r.status}</span></td>
                  <td>{r.last}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-2-asym">
        <div className="erp-card">
          <h4 className="erp-sec-title">Non-Moving Item Analysis</h4>
          <div className="table-wrap">
            <table className="erp-table compact">
              <thead>
                <tr><th>Item Code</th><th>Item Name</th><th>Current Stock</th><th>Last Movement</th><th>Days</th><th>Batch No</th><th>Stock Value</th><th>Suggest Action</th></tr>
              </thead>
              <tbody>
                {nonMovingRows.map((r) => (
                  <tr key={r.code}>
                    <td>{r.code}</td>
                    <td><b>{r.name}</b></td>
                    <td>{r.stock}</td>
                    <td>{r.last}</td>
                    <td>{r.days}</td>
                    <td>{r.batch}</td>
                    <td>₹ {r.val.toFixed(2)}</td>
                    <td>
                      <button type="button" className={`pill ${r.tone}`} onClick={() => onNotify?.(`${r.action} triggered for ${r.name}`)}>
                        {r.action}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <DonutChartCard
          title="Movement Status Distribution"
          centerValue="32"
          centerLabel="Total Item"
          segments={[
            { label: "Fast Move", value: 162, color: "#16a34a" },
            { label: "Moderate Move", value: 250, color: "#f97316" },
            { label: "Slow Move", value: 10, color: "#facc15" },
            { label: "Non Move", value: 10, color: "#ef4444" }
          ]}
        />
      </div>
    </div>
  );
}

export function NonMovableItemsView({ onOpenSupplierReturn, onBack, onNotify }) {
  const [periodFilter, setPeriodFilter] = useState("> 60 Days");
  const [deptFilter, setDeptFilter] = useState("All Department");
  const [supplierFilter, setSupplierFilter] = useState("All Supplier");
  const [search, setSearch] = useState("");
  const [actionedCodes, setActionedCodes] = useState({});

  const nonMovableData = [
    { code: "ITEM-0123", name: "Ranitidine 150", batch: "B2405", dept: "General Medicine", loc: "Central Store - Shelf 1", stock: 80, last: "01/03/2026", days: 76, exp: "31/12/2026", sup: "Medplus Pharma Ltd.", val: 2496, action: "Transfer Stock", tone: "amber" },
    { code: "ITEM-0124", name: "Cetirizine 10mg Tab", batch: "B2445", dept: "OP Pharmacy", loc: "OP Counter 2", stock: 55, last: "18/02/2026", days: 85, exp: "31/12/2026", sup: "Medplus Pharma Ltd.", val: 1676, action: "Return Stock", tone: "red" },
    { code: "ITEM-01104", name: "Ibuprofen 400mg", batch: "B2445", dept: "Orthopedics", loc: "Central Store - Main", stock: 40, last: "-----", days: 110, exp: "31/12/2026", sup: "Sun Pharma", val: 1240, action: "Clearance Sale", tone: "blue" },
    { code: "ITEM-01484", name: "Diclofenac 50mg", batch: "B2458", dept: "Surgery", loc: "Store Branch 1", stock: 30, last: "-----", days: 125, exp: "31/12/2026", sup: "Sun Pharma", val: 920, action: "Write Off", tone: "purple" },
    { code: "ITEM-01512", name: "Amoxicillin Syrup 60ml", batch: "B240175", dept: "Pediatrics", loc: "Pediatrics Store", stock: 45, last: "15/02/2026", days: 94, exp: "22/10/2026", sup: "Cipla Ltd.", val: 1192.5, action: "Return Stock", tone: "red" }
  ];

  const filtered = useMemo(() => {
    const minDays = periodFilter === "> 90 Days" ? 90 : periodFilter === "> 120 Days" ? 120 : 60;
    return nonMovableData.filter((r) => {
      if (r.days < minDays) return false;
      if (deptFilter !== "All Department" && r.dept !== deptFilter) return false;
      if (supplierFilter !== "All Supplier" && r.sup !== supplierFilter) return false;
      if (
        search.trim() &&
        !r.name.toLowerCase().includes(search.toLowerCase()) &&
        !r.code.toLowerCase().includes(search.toLowerCase()) &&
        !r.batch.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [periodFilter, deptFilter, supplierFilter, search]);

  const totalUnits = filtered.reduce((s, r) => s + r.stock, 0);
  const totalValue = filtered.reduce((s, r) => s + r.val, 0);

  const doExcel = () => {
    exportToCsv(
      "non-movable-items.csv",
      ["Item Code", "Item Name", "Batch No", "Department", "Supplier", "Current Stock", "Last Movement", "No Movement Days", "Expiry Date", "Stock Value"],
      filtered.map((r) => [r.code, r.name, r.batch, r.dept, r.sup, r.stock, r.last, r.days, r.exp, r.val])
    );
    onNotify?.("Non-Movable Items report exported to CSV");
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Non-Movable Items"
        onBack={onBack}
        title="Non-Movable Items"
        rightActions={
          <ReportExportButtons
            onExcel={doExcel}
            onPdf={() => window.print()}
            onRefresh={() => onNotify?.("Non-Movable Items refreshed")}
          />
        }
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">Filter Criteria</h4>
        <div className="erp-fields-5-action">
          <label>
            <span>Inactivity Period</span>
            <select value={periodFilter} onChange={(e) => setPeriodFilter(e.target.value)}>
              <option value="> 60 Days">&gt; 60 Days (All Non-Movable)</option>
              <option value="> 90 Days">&gt; 90 Days</option>
              <option value="> 120 Days">&gt; 120 Days</option>
            </select>
          </label>
          <label>
            <span>Department</span>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option>All Department</option>
              <option>General Medicine</option>
              <option>OP Pharmacy</option>
              <option>Orthopedics</option>
              <option>Surgery</option>
              <option>Pediatrics</option>
            </select>
          </label>
          <label>
            <span>Supplier</span>
            <select value={supplierFilter} onChange={(e) => setSupplierFilter(e.target.value)}>
              <option>All Supplier</option>
              <option>Medplus Pharma Ltd.</option>
              <option>Sun Pharma</option>
              <option>Cipla Ltd.</option>
            </select>
          </label>
          <label>
            <span>Search Item</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Item code, name or batch..." />
          </label>
          <div />
          <div className="erp-filter-btns">
            <button type="button" className="erp-btn-green" onClick={() => onNotify?.(`${filtered.length} non-movable items matched`)}><Search size={13} /> Search</button>
            <button type="button" className="erp-btn-outline" onClick={() => { setPeriodFilter("> 60 Days"); setDeptFilter("All Department"); setSupplierFilter("All Supplier"); setSearch(""); }}><RotateCcw size={13} /> Reset</button>
          </div>
        </div>
      </div>

      <KpiStrip
        items={[
          { label: "Non-Movable SKUs", value: filtered.length, tone: "pink", icon: AlertTriangle },
          { label: "Locked Stock Qty", value: totalUnits, tone: "amber", icon: Package },
          { label: "Locked Stock Value", value: `₹ ${totalValue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, tone: "purple", icon: Hourglass },
          { label: "> 90 Days Idle", value: filtered.filter((r) => r.days >= 90).length, tone: "blue", icon: Calendar },
          { label: "Pending Action", value: filtered.filter((r) => !actionedCodes[r.code]).length, tone: "teal", icon: Boxes }
        ]}
      />

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Non-Movable Items List</h4>
        </div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>S. No.</th><th>Item Code</th><th>Item Name</th><th>Department</th><th>Batch No</th><th>Supplier</th><th>Current Stock</th><th>Last Movement Date</th><th>No Movement Days</th><th>Expiry Date</th><th>Stock Value (₹)</th><th>Suggest Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={12} className="po-empty-row">No non-movable items match the selected filter.</td>
                </tr>
              ) : (
                filtered.map((r, idx) => (
                  <tr key={r.code}>
                    <td>{idx + 1}</td>
                    <td>{r.code}</td>
                    <td><b>{r.name}</b><div className="med-form-sub">{r.loc}</div></td>
                    <td>{r.dept}</td>
                    <td>{r.batch}</td>
                    <td>{r.sup}</td>
                    <td><span className="qty-chip">{r.stock}</span></td>
                    <td>{r.last}</td>
                    <td><span className="pill red">{r.days} Days</span></td>
                    <td>{r.exp}</td>
                    <td><b>₹ {r.val.toFixed(2)}</b></td>
                    <td>
                      <button
                        type="button"
                        className={`pill ${actionedCodes[r.code] ? "green" : r.tone}`}
                        onClick={() => {
                          if (r.action === "Return Stock") {
                            onOpenSupplierReturn?.();
                            return;
                          }
                          setActionedCodes((old) => ({ ...old, [r.code]: r.action }));
                          onNotify?.(`${r.action} initiated for ${r.name}`);
                        }}
                      >
                        {actionedCodes[r.code] ? `${r.action} ✓` : r.action}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-2">
        <DonutChartCard
          title="Inactivity Duration Distribution"
          centerValue={filtered.length}
          centerLabel="Non-Movable"
          segments={[
            { label: "60 - 90 Days", value: filtered.filter((r) => r.days < 90).length || 2, color: "#f59e0b" },
            { label: "91 - 120 Days", value: filtered.filter((r) => r.days >= 90 && r.days <= 120).length || 2, color: "#ef4444" },
            { label: "> 120 Days", value: filtered.filter((r) => r.days > 120).length || 1, color: "#9333ea" }
          ]}
        />
        <HorizontalBarsCard
          title="Locked Stock Value by Non-Movable Item"
          items={filtered.slice(0, 5).map((r, i) => ({
            label: r.name,
            value: r.val,
            color: ["#ef4444", "#f97316", "#2563eb", "#a855f7", "#14b8a6"][i % 5]
          }))}
        />
      </div>
    </div>
  );
}

export function StockMovementReportView({ onBack, onNotify }) {
  const depts = [
    { dept: "General Medicine", moves: 456, inQty: 6250, inVal: 12450, outQty: 6250, outVal: 12450, netQty: 1270, netVal: 3850 },
    { dept: "Surgery", moves: 234, inQty: 2850, inVal: 9850, outQty: 2850, outVal: 9850, netQty: 730, netVal: 3850 },
    { dept: "Pediatrics", moves: 156, inQty: 1950, inVal: 4850, outQty: 1950, outVal: 4850, netQty: 740, netVal: 13850 },
    { dept: "Orthopedics", moves: 201, inQty: 1780, inVal: 3850, outQty: 1780, outVal: 3850, netQty: 350, netVal: 50850 },
    { dept: "OP Pharmacy", moves: 98, inQty: 1050, inVal: 2850, outQty: 1050, outVal: 2850, netQty: 70, netVal: 14856 }
  ];

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Stock Movement Report"
        onBack={onBack}
        title="Stock Movement Report"
        rightActions={
          <ReportExportButtons
            onExcel={() => {
              exportToCsv("stock-movement-report.csv", ["Department", "Movements", "Inward Qty", "Outward Qty", "Net Qty", "Net Value"], depts.map((d) => [d.dept, d.moves, d.inQty, d.outQty, d.netQty, d.netVal]));
              onNotify?.("Exported Stock Movement Report CSV");
            }}
            onPdf={() => window.print()}
            onRefresh={() => onNotify?.("Stock movement report refreshed")}
          />
        }
      />

      <div className="erp-card">
        <h4 className="erp-sec-title">Filter Criteria</h4>
        <div className="erp-fields-5-action">
          <label><span>Expiry within</span><select><option>90 Days</option><option>30 Days</option></select></label>
          <label><span>From Date</span><input type="date" defaultValue="2026-05-16" /></label>
          <label><span>To Date</span><input type="date" defaultValue="2026-06-16" /></label>
          <label><span>Department</span><select><option>All Department</option>{depts.map((d) => <option key={d.dept}>{d.dept}</option>)}</select></label>
          <label><span>Location</span><select><option>All Locations</option></select></label>
          <div className="erp-filter-btns">
            <button type="button" className="erp-btn-green" onClick={() => onNotify?.("Filter applied")}><Search size={13} /> Search</button>
            <button type="button" className="erp-btn-outline" onClick={() => onNotify?.("Filters reset")}><RotateCcw size={13} /> Reset</button>
          </div>
        </div>
      </div>

      <KpiStrip
        items={[
          { label: "Total Movements", value: "12,845", tone: "pink", icon: Calendar },
          { label: "Total Outward Qty", value: "12,485", tone: "amber", icon: Package },
          { label: "Total Inward Qty", value: "8,920", tone: "purple", icon: Hourglass },
          { label: "Net Movement Qty", value: "3,565", tone: "amber", icon: AlertTriangle },
          { label: "Net Movement Value", value: "₹ 7,78,108", tone: "blue", icon: Boxes }
        ]}
      />

      <div className="erp-card">
        <div className="erp-card-head"><h4>Movement Summary by department</h4></div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th rowSpan={2}>S. No.</th><th rowSpan={2}>Department</th><th rowSpan={2}>Total Movements</th><th colSpan={2} className="grp-th">Inward Qty</th><th colSpan={2} className="grp-th">Outward Qty</th><th rowSpan={2}>Net Qty</th><th rowSpan={2}>Net Value (₹)</th>
              </tr>
              <tr><th>Qty</th><th>Value (₹)</th><th>Qty</th><th>Value (₹)</th></tr>
            </thead>
            <tbody>
              {depts.map((d, idx) => (
                <tr key={d.dept}>
                  <td>{idx + 1}</td>
                  <td><b>{d.dept}</b></td>
                  <td>{d.moves}</td>
                  <td>{d.inQty}</td><td>{d.inVal.toFixed(2)}</td>
                  <td>{d.outQty}</td><td>{d.outVal.toFixed(2)}</td>
                  <td>{d.netQty.toLocaleString("en-IN")}</td>
                  <td><b>{d.netVal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-2">
        <DonutChartCard
          title="Movement Status Summary"
          centerValue="32"
          centerLabel="Total Item"
          segments={[
            { label: "< 30 Days", value: 8, color: "#ef4444", display: "8 (25.00%)" },
            { label: "31 - 60 Days", value: 14, color: "#f59e0b", display: "14 (43.75%)" },
            { label: "61 - 90 Days", value: 10, color: "#3b82f6", display: "10 (31.25%)" }
          ]}
        />
        <HorizontalBarsCard title="Top 5 Fast Moving Items" items={TOP5_DEFAULT} />
      </div>
    </div>
  );
}

export function StockAdjustmentView({ medicines, onUpdateStock, onBack, onNotify }) {
  const [showNew, setShowNew] = useState(false);
  const [medName, setMedName] = useState("");
  const [adjType, setAdjType] = useState("Stock Count Adjustment");
  const [deltaQty, setDeltaQty] = useState("25");
  const [reason, setReason] = useState("Physical count variance");
  const [rows, setRows] = useState([
    { id: "ADJ/2026/0123", date: "21 May 2026", loc: "Central Store", dept: "General Medicine", type: "Stock Count Adjustment", items: 18, qty: 250, val: 18425, reason: "Physical count variant" },
    { id: "ADJ/2026/0122", date: "18 May 2026", loc: "Store Branch 1", dept: "Pediatrics", type: "Damage / Expiry", items: 19, qty: -180, val: -12565, reason: "Expired Items" },
    { id: "ADJ/2026/0121", date: "16 May 2026", loc: "Central Store", dept: "Orthopedics", type: "Data Correction", items: 20, qty: 75, val: 7280, reason: "System Data Correction" },
    { id: "ADJ/2026/0120", date: "14 May 2026", loc: "Store Branch 2", dept: "General Medicine", type: "Short / Overreceipt", items: 20, qty: 40, val: 4860, reason: "Over receipt" },
    { id: "ADJ/2026/0119", date: "11 May 2026", loc: "Central Store", dept: "Central Store", type: "Return Adjustment", items: 25, qty: -35, val: -3280, reason: "Supplier Return" }
  ]);

  const handlePostAdjustment = (e) => {
    e.preventDefault();
    const med = medicines.find((m) => m.name.toLowerCase() === medName.trim().toLowerCase());
    const qty = Number(deltaQty || 0);
    if (!qty) return;
    if (med) onUpdateStock?.(med.id, qty);
    const next = {
      id: `ADJ/2026/0${124 + rows.length}`,
      date: "16 May 2026",
      loc: "OP Pharmacy Store",
      dept: "OP Pharmacy",
      type: adjType,
      items: 1,
      qty,
      val: qty * Number(med?.purchase || 15),
      reason
    };
    setRows((old) => [next, ...old]);
    setMedName("");
    setShowNew(false);
    onNotify?.(`Adjustment ${next.id} applied (${qty > 0 ? `+${qty}` : qty})`);
  };

  return (
    <div className="erp-page">
      <ModHeader
        backLabel="Back to Stock Adjustment"
        onBack={onBack}
        title="Stock Adjustment"
        rightActions={
          <>
            <button type="button" className="btn green-solid op-mini-btn" onClick={() => setShowNew((s) => !s)}>
              <Plus size={14} /> {showNew ? "Close Form" : "New Adjustment"}
            </button>
            <ReportExportButtons
              onExcel={() => {
                exportToCsv("stock-adjustments.csv", ["Adj No", "Date", "Location", "Department", "Type", "Qty", "Value", "Reason"], rows.map((r) => [r.id, r.date, r.loc, r.dept, r.type, r.qty, r.val, r.reason]));
                onNotify?.("Stock Adjustment exported CSV");
              }}
              onPdf={() => window.print()}
              onRefresh={() => onNotify?.("Stock adjustment ledger refreshed")}
            />
          </>
        }
      />

      {showNew && (
        <form className="erp-card op-inline-form" onSubmit={handlePostAdjustment}>
          <input list="op-inv-meds" value={medName} onChange={(e) => setMedName(e.target.value)} placeholder="Select Medicine..." required />
          <select value={adjType} onChange={(e) => setAdjType(e.target.value)}>
            <option>Stock Count Adjustment</option>
            <option>Damage / Expiry</option>
            <option>Data Correction</option>
          </select>
          <input type="number" value={deltaQty} onChange={(e) => setDeltaQty(e.target.value)} placeholder="Qty (+/-)" required />
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason" />
          <button type="submit" className="erp-btn-primary">Apply Adjustment</button>
        </form>
      )}

      <div className="erp-card">
        <h4 className="erp-sec-title">Filter Criteria</h4>
        <div className="erp-fields-5-action">
          <label><span>Date Range</span><input type="date" defaultValue="2026-05-16" /></label>
          <label><span>Adjustment Type</span><select><option>All Types</option><option>Stock Count Adjustment</option><option>Damage / Expiry</option></select></label>
          <label><span>Department</span><select><option>All Department</option><option>General Medicine</option></select></label>
          <label><span>Location</span><select><option>All Locations</option><option>Central Store</option></select></label>
          <label><span>Item</span><input placeholder="Search item..." /></label>
          <div className="erp-filter-btns">
            <button type="button" className="erp-btn-green" onClick={() => onNotify?.("Filter applied")}><Search size={13} /> Search</button>
            <button type="button" className="erp-btn-outline" onClick={() => onNotify?.("Filters reset")}><RotateCcw size={13} /> Reset</button>
          </div>
        </div>
      </div>

      <KpiStrip
        items={[
          { label: "Total Adjustment", value: "12,845", tone: "pink", icon: Calendar },
          { label: "Total Quantity", value: "12,485", tone: "amber", icon: Package },
          { label: "Total Value Adjustment", value: "₹ 14,720", tone: "purple", icon: Hourglass },
          { label: "Positive Adjustment", value: "14", tone: "amber", icon: AlertTriangle },
          { label: "Negative Adjustment", value: "492", tone: "blue", icon: Boxes }
        ]}
      />

      <div className="erp-card">
        <div className="erp-card-head">
          <h4>Adjustment Summary by Department</h4>
        </div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>S. No.</th><th>Adjustment No</th><th>Date</th><th>Location</th><th>Department</th><th>Adjustment Type</th><th>Items</th><th>Qty Adjustment</th><th>Value (₹)</th><th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={`${r.id}-${idx}`}>
                  <td>{idx + 1}</td>
                  <td><b>{r.id}</b></td>
                  <td>{r.date}</td>
                  <td>{r.loc}</td>
                  <td>{r.dept}</td>
                  <td>{r.type}</td>
                  <td>{r.items}</td>
                  <td><b className={r.qty >= 0 ? "erp-green-amt" : "danger-txt"}>{r.qty}</b></td>
                  <td>{r.val.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  <td>{r.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="erp-grid-2">
        <DonutChartCard
          title="Movement Status Summary"
          centerValue="32"
          centerLabel="Total Item"
          segments={[
            { label: "< 30 Days", value: 8, color: "#ef4444", display: "8 (25.00%)" },
            { label: "31 - 60 Days", value: 14, color: "#f59e0b", display: "14 (43.75%)" },
            { label: "61 - 90 Days", value: 10, color: "#3b82f6", display: "10 (31.25%)" }
          ]}
        />
        <HorizontalBarsCard title="Top 5 Fast Moving Items" items={TOP5_DEFAULT} />
      </div>
    </div>
  );
}
