import React, { useMemo, useState } from "react";
import {
  ArrowLeft, Download, History, Printer, Search, X
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { money } from "../data/mockData";

function parseSlashOrIsoDate(str) {
  if (!str || str === "—") return null;
  const s = String(str).trim();
  const slash = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (slash) {
    return new Date(Number(slash[3]), Number(slash[2]) - 1, Number(slash[1]));
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function addDaysSlash(dateStr, days) {
  const d = parseSlashOrIsoDate(dateStr) || new Date();
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  const dd = String(next.getDate()).padStart(2, "0");
  const mm = String(next.getMonth() + 1).padStart(2, "0");
  const yyyy = next.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function statusBadgeClass(status) {
  const s = String(status || "").toLowerCase();
  if (s.includes("delivered") && !s.includes("partial")) return "dist-badge-green";
  if (s.includes("paid") && !s.includes("partial") && !s.includes("unpaid")) return "dist-badge-green";
  if (s.includes("partial")) return "dist-badge-yellow";
  return "dist-badge-red";
}

export function normalizeDistributorOrders(distributor) {
  const rawOrders = distributor?.orders || [];
  const enriched = rawOrders.map((o, idx) => {
    const qty = Number(o.qty || 0);
    const unitPrice = Number(o.unitPrice || 0);
    const lineItems = Array.isArray(o.lineItems) && o.lineItems.length > 0
      ? o.lineItems.map((li) => {
          const orderedQty = Number(li.qty ?? qty);
          const deliveredQty = Number(
            li.deliveredQty ?? (o.status === "Pending" ? 0 : orderedQty)
          );
          const pendingQty = Math.max(0, orderedQty - deliveredQty);
          const price = Number(li.price ?? unitPrice);
          const gstPct = Number(li.tax ?? 5);
          const total = orderedQty * price;
          const delStatus =
            pendingQty === 0
              ? "Delivered"
              : deliveredQty > 0
              ? "Partially Delivered"
              : "Pending";
          return {
            name: li.name || o.medicine || "Medicine",
            batch: li.batch || o.batch || "—",
            expiry: li.expiry || o.expiry || "—",
            orderedQty,
            deliveredQty,
            pendingQty,
            unitPrice: price,
            gstPct,
            total,
            deliveryStatus: delStatus
          };
        })
      : [
          {
            name: o.medicine || "Medicine",
            batch: o.batch || "—",
            expiry: o.expiry || "—",
            orderedQty: qty,
            deliveredQty: o.status === "Pending" ? 0 : qty,
            pendingQty: o.status === "Pending" ? qty : 0,
            unitPrice,
            gstPct: 5,
            total: o.total != null ? Number(o.total) : qty * unitPrice,
            deliveryStatus: o.status === "Pending" ? "Pending" : "Delivered"
          }
        ];

    const orderedQty = lineItems.reduce((s, li) => s + li.orderedQty, 0);
    const deliveredQty = lineItems.reduce((s, li) => s + li.deliveredQty, 0);
    const pendingQty = Math.max(0, orderedQty - deliveredQty);
    const subtotal = lineItems.reduce((s, li) => s + li.total, 0);
    const discount = Number(o.discount || 0);
    const gstAmount = lineItems.reduce((s, li) => s + (li.total * li.gstPct) / 100, 0);
    const grandTotal = o.total != null ? Number(o.total) : subtotal - discount + gstAmount;

    const deliveryStatus =
      pendingQty === 0
        ? "Delivered"
        : deliveredQty > 0
        ? "Partially Delivered"
        : "Pending";

    const paidAmount =
      o.paidAmount != null
        ? Number(o.paidAmount)
        : deliveryStatus === "Delivered"
        ? grandTotal
        : deliveryStatus === "Partially Delivered"
        ? Math.round(grandTotal * 0.5)
        : 0;
    const balanceAmount = Math.max(0, grandTotal - paidAmount);
    const paymentStatus =
      balanceAmount === 0 ? "Paid" : paidAmount > 0 ? "Partial Paid" : "Unpaid";

    const orderDate = o.date || "06/05/2026";
    const expectedDelivery = o.expectedDeliveryDate || addDaysSlash(orderDate, 2);
    const actualDelivery =
      deliveryStatus === "Pending"
        ? "—"
        : o.actualDeliveryDate || addDaysSlash(orderDate, 1);

    return {
      id: o.id || `PO-2026-${String(idx + 1).padStart(3, "0")}`,
      invoiceNo: o.invoiceNo || `INV-${String(o.id || idx + 1).replace(/[^0-9]/g, "").slice(-4) || "1001"}`,
      orderDate,
      time: o.time || "10:00 AM",
      expectedDelivery,
      actualDelivery,
      deliveryStatus,
      paymentStatus,
      paymentMethod: o.paymentMethod || (paidAmount > 0 ? "Bank Transfer / NEFT" : "—"),
      lastPaymentDate: paidAmount > 0 ? (o.lastPaymentDate || orderDate) : "—",
      orderedQty,
      deliveredQty,
      pendingQty,
      subtotal,
      discount,
      gstAmount,
      grandTotal,
      paidAmount,
      balanceAmount,
      lineItems
    };
  });

  // Sort latest orders first
  return enriched.sort((a, b) => {
    const da = parseSlashOrIsoDate(a.orderDate)?.getTime() || 0;
    const db = parseSlashOrIsoDate(b.orderDate)?.getTime() || 0;
    if (db !== da) return db - da;
    return String(b.id).localeCompare(String(a.id));
  });
}

export function DistributorInvoiceModal({ distributor, order, onClose }) {
  if (!order || !distributor) return null;

  const handleDownloadPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Bloomlife Hospital - Pharmacy", 14, 18);
    doc.setFontSize(10);
    doc.text(`Distributor: ${distributor.name}`, 14, 26);
    doc.text(`GSTIN: ${distributor.id}`, 14, 32);
    doc.text(`Invoice No: ${order.invoiceNo}`, 130, 26);
    doc.text(`PO ID: ${order.id}`, 130, 32);
    doc.text(`Invoice Date: ${order.orderDate}`, 130, 38);
    doc.text(`Delivery Date: ${order.actualDelivery}`, 130, 44);

    autoTable(doc, {
      startY: 52,
      head: [["Medicine", "Batch", "Expiry", "Ordered", "Delivered", "Pending", "Unit Price", "GST%", "Total"]],
      body: order.lineItems.map((li) => [
        li.name,
        li.batch,
        li.expiry,
        li.orderedQty,
        li.deliveredQty,
        li.pendingQty,
        `INR ${li.unitPrice.toFixed(2)}`,
        `${li.gstPct}%`,
        `INR ${li.total.toFixed(2)}`
      ])
    });

    const finalY = doc.lastAutoTable?.finalY ? doc.lastAutoTable.finalY + 10 : 110;
    doc.setFontSize(10);
    doc.text(`Subtotal: INR ${order.subtotal.toFixed(2)}`, 14, finalY);
    doc.text(`GST Amount: INR ${order.gstAmount.toFixed(2)}`, 14, finalY + 6);
    doc.text(`Grand Total: INR ${order.grandTotal.toFixed(2)}`, 14, finalY + 12);
    doc.text(`Amount Paid: INR ${order.paidAmount.toFixed(2)}`, 120, finalY);
    doc.text(`Outstanding: INR ${order.balanceAmount.toFixed(2)}`, 120, finalY + 6);
    doc.text(`Payment Status: ${order.paymentStatus}`, 120, finalY + 12);

    doc.save(`${order.invoiceNo}-${order.id}.pdf`);
  };

  return (
    <div
      className="modal-backdrop dist-invoice-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal dist-invoice-modal">
        <div className="modal-head">
          <div>
            <h3>Purchase Invoice — {order.invoiceNo}</h3>
            <small className="muted">Bloomlife Hospital – Pharmacy</small>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close invoice">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="dist-inv-header-grid">
            <div className="dist-inv-box">
              <small>Distributor</small>
              <strong>{distributor.name}</strong>
              <span>GSTIN: {distributor.id}</span>
              <span>Contact: {distributor.phone}</span>
            </div>
            <div className="dist-inv-box">
              <small>Invoice &amp; Order</small>
              <strong>Invoice: {order.invoiceNo}</strong>
              <span>PO ID: {order.id}</span>
              <span>Invoice Date: {order.orderDate}</span>
              <span>Delivery Date: {order.actualDelivery}</span>
            </div>
          </div>

          <div className="table-wrap dist-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Batch</th>
                  <th>Expiry</th>
                  <th>Ordered</th>
                  <th>Delivered</th>
                  <th>Pending</th>
                  <th>Unit Price</th>
                  <th>GST</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.lineItems.map((li, i) => (
                  <tr key={`${li.name}-${i}`}>
                    <td><b>{li.name}</b></td>
                    <td>{li.batch}</td>
                    <td>{li.expiry}</td>
                    <td>{li.orderedQty}</td>
                    <td>{li.deliveredQty}</td>
                    <td>{li.pendingQty}</td>
                    <td>{money(li.unitPrice)}</td>
                    <td>{li.gstPct}%</td>
                    <td><b>{money(li.total)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="dist-inv-bottom-grid">
            <div className="dist-inv-box">
              <small>Delivery Summary</small>
              <div className="dist-kv"><span>Total Ordered</span><b>{order.orderedQty}</b></div>
              <div className="dist-kv"><span>Total Delivered</span><b>{order.deliveredQty}</b></div>
              <div className="dist-kv"><span>Remaining Qty</span><b>{order.pendingQty}</b></div>
              <div className="dist-kv">
                <span>Delivery Status</span>
                <span className={`dist-badge ${statusBadgeClass(order.deliveryStatus)}`}>
                  {order.deliveryStatus}
                </span>
              </div>
            </div>

            <div className="dist-inv-box">
              <small>Payment Summary</small>
              <div className="dist-kv"><span>Subtotal</span><b>{money(order.subtotal)}</b></div>
              <div className="dist-kv"><span>Discount</span><b>{money(order.discount)}</b></div>
              <div className="dist-kv"><span>GST Amount</span><b>{money(order.gstAmount)}</b></div>
              <div className="dist-kv"><span>Grand Total</span><b>{money(order.grandTotal)}</b></div>
              <div className="dist-kv"><span>Amount Paid</span><b>{money(order.paidAmount)}</b></div>
              <div className="dist-kv"><span>Outstanding Balance</span><b>{money(order.balanceAmount)}</b></div>
              <div className="dist-kv"><span>Payment Method</span><b>{order.paymentMethod}</b></div>
              <div className="dist-kv"><span>Payment Date</span><b>{order.lastPaymentDate}</b></div>
              <div className="dist-kv">
                <span>Payment Status</span>
                <span className={`dist-badge ${statusBadgeClass(order.paymentStatus)}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="dist-inv-actions">
            <button type="button" className="btn light" onClick={handleDownloadPdf}>
              <Download size={14} /> Download PDF
            </button>
            <button type="button" className="btn light" onClick={() => window.print()}>
              <Printer size={14} /> Print Invoice
            </button>
            <button type="button" className="btn green-solid" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DistributorDetailsView({ distributor, onBackToList }) {
  const orders = useMemo(() => normalizeDistributorOrders(distributor), [distributor]);
  const [viewMode, setViewMode] = useState("recent"); // "recent" | "history"
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  // Order History filters
  const [historySearch, setHistorySearch] = useState("");
  const [deliveryFilter, setDeliveryFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const recentOrder = orders[0] || null;

  const historyTotals = useMemo(() => {
    return orders.reduce(
      (acc, o) => {
        acc.totalOrders += 1;
        acc.orderedQty += o.orderedQty;
        acc.deliveredQty += o.deliveredQty;
        acc.totalAmount += o.grandTotal;
        acc.paidAmount += o.paidAmount;
        acc.outstanding += o.balanceAmount;
        return acc;
      },
      { totalOrders: 0, orderedQty: 0, deliveredQty: 0, totalAmount: 0, paidAmount: 0, outstanding: 0 }
    );
  }, [orders]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    const fromD = fromDate ? new Date(fromDate) : null;
    const toD = toDate ? new Date(toDate) : null;
    if (toD) toD.setHours(23, 59, 59, 999);

    return orders.filter((o) => {
      if (q) {
        const match =
          o.id.toLowerCase().includes(q) ||
          o.invoiceNo.toLowerCase().includes(q) ||
          o.lineItems.some((li) => li.name.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (deliveryFilter !== "All" && o.deliveryStatus !== deliveryFilter) return false;
      if (paymentFilter !== "All" && o.paymentStatus !== paymentFilter) return false;
      if (fromD || toD) {
        const od = parseSlashOrIsoDate(o.orderDate);
        if (!od) return false;
        if (fromD && od < fromD) return false;
        if (toD && od > toD) return false;
      }
      return true;
    });
  }, [orders, historySearch, deliveryFilter, paymentFilter, fromDate, toDate]);

  return (
    <div className="dist-details-wrap">
      {/* Top Distributor Info + Order History toggle */}
      <div className="dist-top-bar">
        <div className="dist-info-pills">
          <div><small>Distributor</small><strong>{distributor.name}</strong></div>
          <div><small>ID / GSTIN</small><strong>{distributor.id}</strong></div>
          <div><small>Contact</small><strong>{distributor.phone}</strong></div>
          <div><small>Last Purchase</small><strong>{distributor.lastDate}</strong></div>
        </div>
        <div className="dist-top-actions">
          {viewMode === "history" ? (
            <button type="button" className="po-dist-back-btn" onClick={() => setViewMode("recent")}>
              <ArrowLeft size={14} /> Recent Order Details
            </button>
          ) : (
            <button type="button" className="po-dist-back-btn" onClick={() => setViewMode("history")}>
              <History size={14} /> Order History
            </button>
          )}
        </div>
      </div>

      {viewMode === "recent" ? (
        !recentOrder ? (
          <div className="empty">No purchase orders found for {distributor.name}.</div>
        ) : (
          <>
            <div className="dist-order-meta-grid">
              <div><small>Purchase Order ID</small><strong>{recentOrder.id}</strong></div>
              <div><small>Invoice Number</small><strong>{recentOrder.invoiceNo}</strong></div>
              <div><small>Order Date</small><strong>{recentOrder.orderDate}</strong></div>
              <div><small>Expected Delivery</small><strong>{recentOrder.expectedDelivery}</strong></div>
              <div><small>Actual Delivery</small><strong>{recentOrder.actualDelivery}</strong></div>
              <div>
                <small>Order Status</small>
                <span className={`dist-badge ${statusBadgeClass(recentOrder.deliveryStatus)}`}>
                  {recentOrder.deliveryStatus}
                </span>
              </div>
              <div>
                <small>Payment Status</small>
                <span className={`dist-badge ${statusBadgeClass(recentOrder.paymentStatus)}`}>
                  {recentOrder.paymentStatus}
                </span>
              </div>
            </div>

            <div className="dist-summary-4">
              <div className="dist-white-card">
                <small>Total Ordered Qty</small>
                <strong>{recentOrder.orderedQty.toLocaleString("en-IN")}</strong>
              </div>
              <div className="dist-white-card">
                <small>Total Delivered Qty</small>
                <strong>{recentOrder.deliveredQty.toLocaleString("en-IN")}</strong>
              </div>
              <div className="dist-white-card">
                <small>Pending Delivery Qty</small>
                <strong>{recentOrder.pendingQty.toLocaleString("en-IN")}</strong>
              </div>
              <div className="dist-white-card">
                <small>Total Payment Amount</small>
                <strong>{money(recentOrder.grandTotal)}</strong>
              </div>
            </div>

            <div className="table-wrap dist-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Medicine Name</th>
                    <th>Batch Number</th>
                    <th>Ordered Qty</th>
                    <th>Delivered Qty</th>
                    <th>Pending Qty</th>
                    <th>Unit Price</th>
                    <th>Total Amount</th>
                    <th>Delivery Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrder.lineItems.map((li, idx) => (
                    <tr key={`${li.name}-${idx}`}>
                      <td><b>{li.name}</b></td>
                      <td>{li.batch}</td>
                      <td>{li.orderedQty}</td>
                      <td>{li.deliveredQty}</td>
                      <td>{li.pendingQty}</td>
                      <td>{money(li.unitPrice)}</td>
                      <td><b>{money(li.total)}</b></td>
                      <td>
                        <span className={`dist-badge ${statusBadgeClass(li.deliveryStatus)}`}>
                          {li.deliveryStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="dist-payment-summary-bar">
              <div><small>Total Invoice Amount</small><strong>{money(recentOrder.grandTotal)}</strong></div>
              <div><small>Amount Paid</small><strong>{money(recentOrder.paidAmount)}</strong></div>
              <div><small>Pending Payment</small><strong>{money(recentOrder.balanceAmount)}</strong></div>
              <div><small>Payment Method</small><strong>{recentOrder.paymentMethod}</strong></div>
              <div><small>Last Payment Date</small><strong>{recentOrder.lastPaymentDate}</strong></div>
              <div>
                <small>Payment Status</small>
                <span className={`dist-badge ${statusBadgeClass(recentOrder.paymentStatus)}`}>
                  {recentOrder.paymentStatus}
                </span>
              </div>
              <button
                type="button"
                className="view-btn"
                onClick={() => setInvoiceOrder(recentOrder)}
              >
                View Invoice
              </button>
            </div>
          </>
        )
      ) : (
        <>
          <div className="dist-summary-6">
            <div className="dist-white-card"><small>Total Orders</small><strong>{historyTotals.totalOrders}</strong></div>
            <div className="dist-white-card"><small>Ordered Qty</small><strong>{historyTotals.orderedQty.toLocaleString("en-IN")}</strong></div>
            <div className="dist-white-card"><small>Delivered Qty</small><strong>{historyTotals.deliveredQty.toLocaleString("en-IN")}</strong></div>
            <div className="dist-white-card"><small>Total Purchase</small><strong>{money(historyTotals.totalAmount)}</strong></div>
            <div className="dist-white-card"><small>Amount Paid</small><strong>{money(historyTotals.paidAmount)}</strong></div>
            <div className="dist-white-card"><small>Outstanding</small><strong>{money(historyTotals.outstanding)}</strong></div>
          </div>

          <div className="dist-history-filters">
            <div className="po-dist-search-wrap dist-hist-search">
              <Search size={14} />
              <input
                type="text"
                placeholder="Search order ID, invoice, or medicine..."
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
              />
            </div>
            <div className="dist-date-field">
              <label htmlFor="dist-from-date">From</label>
              <input
                id="dist-from-date"
                type="date"
                value={fromDate}
                onChange={(e) => {
                  const nextFrom = e.target.value;
                  setFromDate(nextFrom);
                  if (nextFrom) {
                    const d = new Date(`${nextFrom}T00:00:00`);
                    d.setDate(d.getDate() + 1);
                    const nextDay = d.toISOString().slice(0, 10);
                    if (!toDate || toDate <= nextFrom) {
                      setToDate(nextDay);
                    }
                  }
                }}
                aria-label="From date"
              />
            </div>
            <div className="dist-date-field">
              <label htmlFor="dist-to-date">To</label>
              <input
                id="dist-to-date"
                type="date"
                value={toDate}
                min={
                  fromDate
                    ? (() => {
                        const d = new Date(`${fromDate}T00:00:00`);
                        d.setDate(d.getDate() + 1);
                        return d.toISOString().slice(0, 10);
                      })()
                    : undefined
                }
                onChange={(e) => setToDate(e.target.value)}
                aria-label="To date"
              />
            </div>
            <select value={deliveryFilter} onChange={(e) => setDeliveryFilter(e.target.value)} aria-label="Delivery status">
              <option value="All">All Delivery</option>
              <option value="Delivered">Delivered</option>
              <option value="Partially Delivered">Partially Delivered</option>
              <option value="Pending">Pending</option>
            </select>
            <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} aria-label="Payment status">
              <option value="All">All Payment</option>
              <option value="Paid">Paid</option>
              <option value="Partial Paid">Partial Paid</option>
              <option value="Unpaid">Unpaid</option>
            </select>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="empty">No matching orders found.</div>
          ) : (
            <div className="table-wrap dist-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Order Date</th>
                    <th>Invoice No</th>
                    <th>Ordered</th>
                    <th>Delivered</th>
                    <th>Pending</th>
                    <th>Total</th>
                    <th>Paid</th>
                    <th>Balance</th>
                    <th>Delivery Status</th>
                    <th>Payment Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((o) => (
                    <tr key={o.id}>
                      <td><b>{o.id}</b></td>
                      <td>{o.orderDate}</td>
                      <td>{o.invoiceNo}</td>
                      <td>{o.orderedQty}</td>
                      <td>{o.deliveredQty}</td>
                      <td>{o.pendingQty}</td>
                      <td>{money(o.grandTotal)}</td>
                      <td>{money(o.paidAmount)}</td>
                      <td>{money(o.balanceAmount)}</td>
                      <td>
                        <span className={`dist-badge ${statusBadgeClass(o.deliveryStatus)}`}>
                          {o.deliveryStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`dist-badge ${statusBadgeClass(o.paymentStatus)}`}>
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="view-btn"
                          onClick={() => setInvoiceOrder(o)}
                        >
                          View Invoice
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {invoiceOrder && (
        <DistributorInvoiceModal
          distributor={distributor}
          order={invoiceOrder}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </div>
  );
}
