import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Ban,
  BarChart3,
  Boxes,
  Calendar,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  FileText,
  GitBranch,
  MapPin,
  Package,
  SlidersHorizontal,
  Truck,
  Undo2
} from "lucide-react";
import { GrnApprovalView, GrnCreateView, GrnStatusReportsView } from "./inventory/GrnModules";
import {
  DepartmentIndentView,
  DepartmentIssueView,
  DepartmentLocationView,
  DepartmentReceiveView,
  DeptIndentReportView,
  SupplierReturnView
} from "./inventory/DepartmentModules";
import {
  DeptStockStatusView,
  FastSlowNonMovingView,
  NonMovableItemsView,
  ShortExpiryItemsView,
  StockAdjustmentView,
  StockMovementReportView
} from "./inventory/AnalyticsModules";

const INVENTORY_MODULES = [
  { id: "grn", title: "GRN", desc: "Create and manage goods receipt note", tone: "blue", icon: Package },
  { id: "dept-receive", title: "Department Receive", desc: "Receive items issued to departments", tone: "blue", icon: Truck },
  { id: "dept-stock-status", title: "Department wise current stock status", desc: "View current stock status by department", tone: "blue", icon: Boxes },
  { id: "grn-approval", title: "GRN Approval / Modification", desc: "Approve or modify GRN before posting to inventory", tone: "green", icon: ClipboardCheck },
  { id: "dept-location", title: "Department Location Management", desc: "Manage department locations for inventory tracking", tone: "purple", icon: MapPin },
  { id: "short-expiry", title: "Short Expiry Item", desc: "View items that are about to expire soon", tone: "green", icon: Clock },
  { id: "grn-reports", title: "GRN Status & Reports", desc: "View GRN status and related reports", tone: "purple", icon: FileText },
  { id: "stock-adjustment", title: "Stock Adjustment", desc: "Adjust stock based on location, item, batch, expiry...", tone: "sky", icon: SlidersHorizontal },
  { id: "non-movable", title: "Non Movable Items", desc: "View and manage items marked as non-movable", tone: "purple", icon: Ban },
  { id: "dept-indent", title: "Department Indent", desc: "Create indent request for required items", tone: "amber", icon: GitBranch },
  { id: "supplier-return", title: "Supplier Return", desc: "Process and manage items returned to supplier", tone: "amber", icon: Undo2 },
  { id: "fast-slow", title: "Fast / Slow / Non-Movable items", desc: "View items based on fast, slow, or non-movable status", tone: "amber", icon: ArrowLeftRight },
  { id: "dept-issues", title: "Department Issues", desc: "Issue item to departments based on indent", tone: "teal", icon: AlertCircle },
  { id: "dept-report", title: "Department Indent Issue Receive Report", desc: "View indent, issue, and receive summary reports", tone: "teal", icon: ClipboardList },
  { id: "stock-movement", title: "Stock Movement Reports", desc: "View detailed stock movement reports", tone: "teal", icon: BarChart3 }
];

function formatDashDate(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${d.getFullYear()}`;
}

function formatClock12(d = new Date()) {
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

const INITIAL_GRNS = [
  { id: "GRN/2026/000125", date: "16/05/2026", poNo: "PO/2026/000087", supplier: "Apollo Hospitals Pvt. Ltd", store: "Main Store", department: "OP Pharmacy", totalItems: 4, totalQty: 240, totalAmount: 2945, status: "Approved", receivedBy: "Ramesh Kumar", supplyType: "Local" },
  { id: "GRN/2026/000124", date: "15/05/2026", poNo: "PO/2026/000086", supplier: "Sun Pharma Laboratories Ltd.", store: "Main Store", department: "OP Pharmacy", totalItems: 6, totalQty: 510, totalAmount: 4320, status: "Partially Received", receivedBy: "Sathish Kumar", supplyType: "Local" },
  { id: "GRN/2026/000123", date: "14/05/2026", poNo: "PO/2026/000085", supplier: "Cipla Ltd.", store: "OP Pharmacy", department: "OP Pharmacy", totalItems: 3, totalQty: 180, totalAmount: 1785, status: "Pending Approval", receivedBy: "", supplyType: "Local" },
  { id: "GRN/2026/000122", date: "13/05/2026", poNo: "PO/2026/000084", supplier: "Macleods Pharmaceutical Ltd", store: "Main Store", department: "OP Pharmacy", totalItems: 5, totalQty: 300, totalAmount: 3260, status: "Approved", receivedBy: "Ramesh Kumar", supplyType: "Import" },
  { id: "GRN/2026/000121", date: "12/05/2026", poNo: "PO/2026/000083", supplier: "Lupin Ltd.", store: "Main Store", department: "OP Pharmacy", totalItems: 2, totalQty: 90, totalAmount: 980, status: "Rejected", receivedBy: "Sathish Kumar", supplyType: "Local" }
];

export default function OpInventoryHub({
  medicines = [],
  purchases = [],
  bills = [],
  onUpdateStock,
  onAddToPurchaseOrder,
  onNotify
}) {
  const [activeModId, setActiveModId] = useState(null);
  const [grnList, setGrnList] = useState(INITIAL_GRNS);

  const goBack = () => setActiveModId(null);

  const handleSaveGrn = (newGrn) => {
    setGrnList((old) => [newGrn, ...old]);
    onNotify?.(`${newGrn.id} saved (${newGrn.status})`);
  };

  const handleApproveGrn = (grnId, editedItems, approver) => {
    (editedItems || []).forEach((it) => {
      const match = medicines.find(
        (m) => m.name.toLowerCase() === (it.name || "").split(" Tab")[0].trim().toLowerCase()
      );
      if (match && Number(it.qtyRec) > 0) {
        onUpdateStock?.(match.id, Number(it.qtyRec));
      }
    });
    setGrnList((old) =>
      old.map((g) => (g.id === grnId ? { ...g, status: "Approved", receivedBy: approver || g.receivedBy } : g))
    );
    onNotify?.(`${grnId} approved & posted to inventory`);
    goBack();
  };

  const handleSubmitSupplierReturn = (retItems) => {
    (retItems || []).forEach((it) => {
      const match = medicines.find(
        (m) => m.name.toLowerCase() === (it.name || "").split(" Tablet")[0].trim().toLowerCase()
      );
      if (match && Number(it.ret) > 0) {
        onUpdateStock?.(match.id, -Number(it.ret));
      }
    });
  };

  if (activeModId === "grn") {
    return <GrnCreateView grnList={grnList} onSaveGrn={handleSaveGrn} onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "grn-approval") {
    return <GrnApprovalView grnList={grnList} onApproveGrn={handleApproveGrn} onBack={goBack} />;
  }
  if (activeModId === "grn-reports") {
    return (
      <GrnStatusReportsView
        grnList={grnList}
        onBack={goBack}
        onOpenNewGrn={() => setActiveModId("grn")}
        onNotify={onNotify}
      />
    );
  }
  if (activeModId === "dept-indent") {
    return (
      <DepartmentIndentView
        onSubmitIndent={() => {}}
        onBack={goBack}
        onNotify={onNotify}
      />
    );
  }
  if (activeModId === "dept-issues") {
    return (
      <DepartmentIssueView
        medicines={medicines}
        onIssueStock={onUpdateStock}
        onBack={goBack}
        onNotify={onNotify}
      />
    );
  }
  if (activeModId === "dept-receive") {
    return (
      <DepartmentReceiveView
        onSubmitReceive={() => {}}
        onBack={goBack}
        onNotify={onNotify}
      />
    );
  }
  if (activeModId === "dept-location") {
    return <DepartmentLocationView onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "supplier-return") {
    return (
      <SupplierReturnView
        onSubmitReturn={handleSubmitSupplierReturn}
        onBack={goBack}
        onNotify={onNotify}
      />
    );
  }
  if (activeModId === "dept-report") {
    return <DeptIndentReportView onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "dept-stock-status") {
    return <DeptStockStatusView onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "short-expiry") {
    return (
      <ShortExpiryItemsView
        medicines={medicines}
        onOpenSupplierReturn={() => setActiveModId("supplier-return")}
        onBack={goBack}
        onNotify={onNotify}
      />
    );
  }
  if (activeModId === "non-movable") {
    return (
      <NonMovableItemsView
        onOpenSupplierReturn={() => setActiveModId("supplier-return")}
        onBack={goBack}
        onNotify={onNotify}
      />
    );
  }
  if (activeModId === "fast-slow") {
    return (
      <FastSlowNonMovingView
        onBack={goBack}
        onNotify={onNotify}
      />
    );
  }
  if (activeModId === "stock-movement") {
    return <StockMovementReportView onBack={goBack} onNotify={onNotify} />;
  }
  if (activeModId === "stock-adjustment") {
    return (
      <StockAdjustmentView
        medicines={medicines}
        onUpdateStock={onUpdateStock}
        onBack={goBack}
        onNotify={onNotify}
      />
    );
  }

  return (
    <div className="op-inv-hub">
      <div className="op-inv-top-row">
        <h2>Inventory</h2>
        <div className="op-inv-meta">
          <span><Calendar size={15} /> {formatDashDate()}</span>
          <span><Clock size={15} /> {formatClock12()}</span>
        </div>
      </div>

      <section className="panel glossy-card op-inv-details-card">
        <div className="op-inv-details-title">Details</div>
        <div className="op-inv-modules-grid">
          {INVENTORY_MODULES.map((mod) => {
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
      </section>

      <datalist id="op-inv-meds">
        {medicines.map((m) => (
          <option key={m.id} value={m.name} />
        ))}
      </datalist>
    </div>
  );
}
