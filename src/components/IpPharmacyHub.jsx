import React, { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowLeftRight,
  Ban,
  BarChart3,
  Boxes,
  Calendar,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileBarChart2,
  GitBranch,
  Repeat,
  ShieldAlert,
  Truck,
  Undo2,
  UserCheck
} from "lucide-react";
import {
  DepartmentIndentView,
  DepartmentIssueView,
  DepartmentReceiveView
} from "./inventory/DepartmentModules";
import {
  DeptStockStatusView,
  FastSlowNonMovingView,
  NonMovableItemsView,
  ShortExpiryItemsView,
  StockMovementReportView
} from "./inventory/AnalyticsModules";
import {
  IpDepartmentReportsView,
  IpItemConsumptionView,
  IpLocationTransferView,
  IpPatientIssueView,
  IpPatientReturnsView,
  IpQuickItemSearchWidget,
  IpScheduleDrugReportsView
} from "./inventory/IpModules";

const IP_INVENTORY_TILES = [
  { id: "dept-indent", title: "Department Indent", desc: "2.1 Create inpatient department indent request", tone: "amber", icon: GitBranch },
  { id: "dept-issue", title: "Department Issue", desc: "2.2 Issue items to inpatient departments", tone: "teal", icon: AlertCircle },
  { id: "dept-receive", title: "Department Receive", desc: "2.3 Receive items issued to departments", tone: "blue", icon: Truck },
  { id: "loc-transfer", title: "Item Location Transfer", desc: "2.4 Transfer stock between wards & stores", tone: "purple", icon: Repeat },
  { id: "patient-issue", title: "Patient Issue", desc: "2.5 Issue medicines to admitted IP patients", tone: "green", icon: UserCheck },
  { id: "patient-returns", title: "Patient Returns", desc: "2.6 Process unused IP patient returns", tone: "amber", icon: Undo2 },
  { id: "current-stock", title: "Current Stock Status", desc: "2.7 View department wise current stock status", tone: "blue", icon: Boxes },
  { id: "short-expiry", title: "Short Expiry Items", desc: "2.8 View items expiring soon", tone: "green", icon: Clock },
  { id: "non-movable", title: "Non Movable Items", desc: "2.9 View & manage non-movable items", tone: "purple", icon: Ban },
  { id: "fast-slow", title: "Fast moving / Slow moving Items", desc: "2.10 View fast & slow moving items", tone: "amber", icon: ArrowLeftRight },
  { id: "schedule-drug", title: "Schedule Drug Reports", desc: "2.11 Track Schedule H / H1 / X drugs", tone: "sky", icon: ShieldAlert }
];

const IP_DEPT_INVENTORY_TILES = [
  { id: "dept-indent", title: "Department Indent", desc: "1.1 Raise ward / OT / CCU indent", tone: "amber", icon: GitBranch },
  { id: "dept-issue", title: "Department Issue", desc: "1.2 Issue items to ward / OT / CCU", tone: "teal", icon: AlertCircle },
  { id: "dept-receive", title: "Department Receive", desc: "1.3 Receive items in ward store", tone: "blue", icon: Truck },
  { id: "loc-transfer", title: "Item Location Transfer", desc: "1.4 Transfer across Wards / OT / CCU", tone: "purple", icon: Repeat },
  { id: "item-consumption", title: "Item Consumption", desc: "1.5 Record ward & bedside consumption", tone: "green", icon: Activity },
  { id: "current-stock", title: "Current Stock Status", desc: "1.6 View ward-wise current stock", tone: "blue", icon: Boxes }
];

const IP_DEPT_REPORT_TILES = [
  { id: "rpt-dept-indent", title: "Department wise Indent Reports", desc: "2.1 Ward & OT indent history", tone: "blue", icon: FileBarChart2 },
  { id: "rpt-dept-issue", title: "Department wise Issue Reports", desc: "2.2 Department issue register", tone: "teal", icon: FileBarChart2 },
  { id: "rpt-dept-receive", title: "Department wise Receive Reports", desc: "2.3 Department receive register", tone: "green", icon: ClipboardCheck },
  { id: "rpt-pat-indent", title: "Patient wise Indent Reports", desc: "2.4 IP patient indent log", tone: "purple", icon: FileBarChart2 },
  { id: "rpt-pat-issue", title: "Patient wise Issue Reports", desc: "2.5 IP patient dispensing report", tone: "amber", icon: FileBarChart2 },
  { id: "rpt-pat-receive", title: "Patient wise Receive Reports", desc: "2.6 Patient return & receive report", tone: "sky", icon: FileBarChart2 },
  { id: "rpt-stock-consumption", title: "Stock Consumption Report", desc: "2.7 Ward stock consumption summary", tone: "teal", icon: BarChart3 }
];

const IP_DEPT_SHORT_EXPIRY_TILES = [
  { id: "non-movable", title: "Non Movable Items", desc: "3.1 View ward non-movable & idle items", tone: "purple", icon: Ban }
];

function formatDashDate(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${d.getFullYear()}`;
}

function formatClock12(d = new Date()) {
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export default function IpPharmacyHub({
  mode = "inventory",
  medicines = [],
  onUpdateStock,
  onAddToPurchaseOrder,
  onNotify
}) {
  const [activeModId, setActiveModId] = useState(null);
  const goBack = () => setActiveModId(null);

  useEffect(() => {
    setActiveModId(null);
  }, [mode]);

  if (mode === "item-search") {
    return (
      <div className="op-inv-hub">
        <div className="op-inv-top-row">
          <h2>IP Pharmacy — Item Search</h2>
          <div className="op-inv-meta">
            <span><Calendar size={15} /> {formatDashDate()}</span>
            <span><Clock size={15} /> {formatClock12()}</span>
          </div>
        </div>
        <section className="panel glossy-card op-inv-details-card">
          <div className="op-inv-details-title">Search Options (Item Search · Generic Search · Stock Code Search)</div>
          <IpQuickItemSearchWidget
            medicines={medicines}
            onSelectForOrder={onAddToPurchaseOrder}
            expandedDefault={true}
          />
        </section>
      </div>
    );
  }

  // Sub-page routing for active tile
  if (activeModId === "dept-indent") {
    return <DepartmentIndentView onSubmitIndent={() => {}} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "dept-issue") {
    return <DepartmentIssueView medicines={medicines} onIssueStock={onUpdateStock} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "dept-receive") {
    return <DepartmentReceiveView onSubmitReceive={() => {}} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "loc-transfer") {
    return <IpLocationTransferView medicines={medicines} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "patient-issue") {
    return <IpPatientIssueView medicines={medicines} onIssueStock={onUpdateStock} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "patient-returns") {
    return <IpPatientReturnsView medicines={medicines} onRestoreStock={onUpdateStock} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "item-consumption") {
    return <IpItemConsumptionView medicines={medicines} onConsumeStock={onUpdateStock} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "current-stock") {
    return <DeptStockStatusView onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "short-expiry") {
    return <ShortExpiryItemsView medicines={medicines} onOpenSupplierReturn={goBack} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "non-movable") {
    return <NonMovableItemsView onOpenSupplierReturn={goBack} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "fast-slow") {
    return <FastSlowNonMovingView onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "schedule-drug") {
    return <IpScheduleDrugReportsView onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "rpt-stock-consumption") {
    return <StockMovementReportView onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId && activeModId.startsWith("rpt-")) {
    const found = IP_DEPT_REPORT_TILES.find((t) => t.id === activeModId);
    return (
      <IpDepartmentReportsView
        reportTitle={found?.title || "IP Department Report"}
        reportKind={activeModId.includes("pat") ? "patient" : "dept"}
        onBack={goBack}
        onNotify={onNotify}
      />
    );
  }

  const renderTileGrid = (tiles) => (
    <div className="op-inv-modules-grid">
      {tiles.map((mod) => {
        const Icon = mod.icon;
        return (
          <button
            key={mod.id}
            type="button"
            className="op-inv-tile"
            onClick={() => setActiveModId(mod.id)}
          >
            <span className={`op-inv-tile-ico ${mod.tone}`}>
              <Icon size={18} />
            </span>
            <span className="op-inv-tile-text">
              <strong>{mod.title}</strong>
              <small>{mod.desc}</small>
            </span>
            <ChevronRight size={16} className="op-inv-tile-arrow" />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="op-inv-hub">
      <div className="op-inv-top-row">
        <h2>{mode === "department" ? "Department (Wards / OT / CCU)" : "IP Inventory"}</h2>
        <div className="op-inv-meta">
          <span><Calendar size={15} /> {formatDashDate()}</span>
          <span><Clock size={15} /> {formatClock12()}</span>
        </div>
      </div>

      {mode === "department" ? (
        <>
          <section className="panel glossy-card op-inv-details-card">
            <div className="op-inv-details-title">1. INVENTORY</div>
            {renderTileGrid(IP_DEPT_INVENTORY_TILES)}
          </section>

          <section className="panel glossy-card op-inv-details-card">
            <div className="op-inv-details-title">2. REPORTS</div>
            {renderTileGrid(IP_DEPT_REPORT_TILES)}
          </section>

          <section className="panel glossy-card op-inv-details-card">
            <div className="op-inv-details-title">3. SHORT EXPIRY</div>
            {renderTileGrid(IP_DEPT_SHORT_EXPIRY_TILES)}
          </section>
        </>
      ) : (
        <section className="panel glossy-card op-inv-details-card">
          <div className="op-inv-details-title">Details</div>
          {renderTileGrid(IP_INVENTORY_TILES)}
        </section>
      )}

      <datalist id="ip-hub-meds">
        {medicines.map((m) => (
          <option key={m.id} value={m.name} />
        ))}
      </datalist>
    </div>
  );
}
