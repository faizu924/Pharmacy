import React, { useState } from "react";
import {
  Banknote, Check, CheckCircle2, ChevronDown, CreditCard, FileText, Globe,
  Mail, Printer, Save, ShieldCheck, ShieldPlus, X
} from "lucide-react";
import bloomLifeLogo from "../assets/bloomlife-logo.png";
import { money } from "../data/mockData";

function DemoQrGraphic() {
  return (
    <svg viewBox="0 0 120 120" className="qr-svg" aria-label="Sample Payment QR Scanner">
      <rect width="120" height="120" rx="8" fill="#ffffff" />
      <rect x="8" y="8" width="30" height="30" rx="4" fill="none" stroke="#0f172a" strokeWidth="5" />
      <rect x="16" y="16" width="14" height="14" rx="2" fill="#0f172a" />
      <rect x="82" y="8" width="30" height="30" rx="4" fill="none" stroke="#0f172a" strokeWidth="5" />
      <rect x="90" y="16" width="14" height="14" rx="2" fill="#0f172a" />
      <rect x="8" y="82" width="30" height="30" rx="4" fill="none" stroke="#0f172a" strokeWidth="5" />
      <rect x="16" y="90" width="14" height="14" rx="2" fill="#0f172a" />
      <path
        d="M48 10h8v8h-8zm16 0h8v16h-8zm-16 16h8v16h-8zm16 16h16v8H64zm-40 8h16v8H24zm24 0h8v16h-8zm36 0h8v8h-8zm16 0h12v16h-12zM10 64h16v8H10zm24 0h16v16H34zm24 0h8v8h-8zm16 8h16v8H74zm-30 16h16v8H44zm24 0h8v16h-8zm16 0h16v16H84zm-36 16h12v8H48zm48 0h14v8H96z"
        fill="#0f172a"
      />
      <circle cx="60" cy="60" r="10" fill="#2563eb" />
      <path d="M56 60l3 3 5-6" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Modals({
  type,
  selected,
  onClose,
  onSaveMedicine,
  onAdjustStock,
  onPayBill
}) {
  const [form, setForm] = useState(
    selected || {
      status: "In Stock",
      type: "",
      form: "",
      category: "",
      supplier: ""
    }
  );
  const [delta, setDelta] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [showFinalReceipt, setShowFinalReceipt] = useState(false);
  const [openMethod, setOpenMethod] = useState(null); // null | "cash" | "online" | "insurance"
  const [cashTendered, setCashTendered] = useState(
    selected?.total ? String(Math.ceil(Number(selected.total))) : ""
  );
  const [insuranceForm, setInsuranceForm] = useState({
    insuredName: selected?.patient || "",
    provider: "",
    policyNo: "",
    claimRef: "",
    coverage: "Cashless"
  });
  const [paidReceipt, setPaidReceipt] = useState(null);

  const toggleMethod = (key) => {
    setOpenMethod((prev) => (prev === key ? null : key));
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const titleMap = {
    medicine: selected ? "Edit Medicine" : "Add New Medicine",
    adjust: "Adjust Stock",
    billDetail: "Invoice Details",
    settings: "Session & Preferences"
  };

  if (type === "billDetail" && selected) {
    const lineItems = selected.items || [];
    const subTotal =
      selected.subTotal !== undefined
        ? selected.subTotal
        : lineItems.reduce((s, it) => s + Number(it.price || 0) * Number(it.qty || 1), 0);

    if (showFinalReceipt) {
      const receiptMethod = paidReceipt?.method || selected.paymentMethod || "Cash";
      const receiptRef = paidReceipt?.ref || selected.paymentRef || `TXN${selected.id.replace(/\D/g, "") || "568974"}`;
      const receiptNo = `PAY/${new Date().getFullYear()}/${selected.id.replace(/\D/g, "") || "05123"}`;
      const patientEmail = `${(selected.patient || "patient").toLowerCase().replace(/[^a-z0-9]+/g, ".")}@gmail.com`;

      return (
        <ModalShell title="Payment Receipt" onClose={onClose}>
          <div className="receipt-sheet">
            <div className="receipt-top-wrap">
              <div className="receipt-top">
                <img src={bloomLifeLogo} alt="BloomLife Hospital" className="receipt-logo-img" />
                <div className="receipt-title-block">
                  <h2>PAYMENT RECEIPT</h2>
                  <div className="receipt-title-bar" />
                </div>
              </div>

              <div className="receipt-meta-grid">
                <div className="receipt-left-col">
                  <div className="receipt-section-block">
                    <h5>BILLED TO</h5>
                    <strong>{selected.patient}</strong>
                    {selected.uhid && <p>UHID: {selected.uhid}</p>}
                    <p>{selected.address || "12, Green Park Street, Anna Nagar"}</p>
                    <p>Tamil Nadu, India</p>
                    {selected.phone && <p>{selected.phone}</p>}
                  </div>

                  <div className="receipt-section-block receipt-hospital-block">
                    <h5>YOUR HOSPITAL</h5>
                    <strong>BloomLife Hospital</strong>
                    <p>123, Health City Road</p>
                    <p>Nungambakkam, Chennai - 600034</p>
                    <p>Tamil Nadu, India</p>
                    <p>+91 44 1234 5678</p>
                    <p>info@bloomlifehospital.com</p>
                    <p>www.bloomlifehospital.com</p>
                  </div>
                </div>

                <div className="receipt-right-col">
                  <div className="receipt-info-card">
                    <div className="receipt-kv-list">
                      <div>
                        <span>Receipt No.</span>
                        <b>: {receiptNo}</b>
                      </div>
                      <div>
                        <span>Transaction ID</span>
                        <b>: {receiptRef}</b>
                      </div>
                      <div>
                        <span>Payment Date &amp; Time</span>
                        <b>: {selected.date}, {selected.time || "10:30 AM"}</b>
                      </div>
                      <div>
                        <span>Payment Mode</span>
                        <b>: {receiptMethod}</b>
                      </div>
                      {selected.rxId && (
                        <div>
                          <span>Prescription ID</span>
                          <b>: {selected.rxId}</b>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="receipt-magenta-line" />
                </div>
              </div>
            </div>

            <div className="receipt-middle-wrap">
              <table className="receipt-table">
                <colgroup>
                  <col style={{ width: "52px" }} />
                  <col />
                  <col style={{ width: "160px" }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className="col-center">#</th>
                    <th>Description</th>
                    <th style={{ textAlign: "right" }}>Amount ( ₹ )</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.length > 0 ? (
                    <>
                      {lineItems.map((it, i) => {
                        const lineTot = Number(it.price || 0) * Number(it.qty || 1);
                        return (
                          <tr key={i}>
                            <td className="col-center">{i + 1}</td>
                            <td>
                              <b>{it.name}</b>{" "}
                              <span className="receipt-item-qty">
                                ({it.qty} × {money(it.price || 0)})
                              </span>
                            </td>
                            <td style={{ textAlign: "right" }}>{money(lineTot)}</td>
                          </tr>
                        );
                      })}
                      {selected.gst > 0 && (
                        <tr>
                          <td className="col-center">{lineItems.length + 1}</td>
                          <td>GST (5%)</td>
                          <td style={{ textAlign: "right" }}>{money(selected.gst)}</td>
                        </tr>
                      )}
                    </>
                  ) : (
                    <tr>
                      <td className="col-center">1</td>
                      <td>Pharmacy Medicines Bill ({selected.id})</td>
                      <td style={{ textAlign: "right" }}>{money(selected.total)}</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2} className="receipt-total-label">TOTAL AMOUNT</td>
                    <td className="receipt-total-val">{money(selected.total)}</td>
                  </tr>
                </tfoot>
              </table>

              <div className="receipt-ack-note">
                Received with thanks towards BloomLife Hospital Pharmacy medicines and services.
              </div>
            </div>

            <div className="receipt-bottom-wrap">
              <div className="receipt-bottom-grid">
                <div>
                  <div className="receipt-summary-box">
                    <h5>PAYMENT SUMMARY</h5>
                    <div className="receipt-kv-list compact">
                      <div><span>Amount Paid</span><b>: {money(selected.total)}</b></div>
                      <div><span>Payment Method</span><b>: {receiptMethod}</b></div>
                      <div><span>Transaction ID</span><b>: {receiptRef}</b></div>
                      <div>
                        <span>Payment Status</span>
                        <b className="receipt-paid-tag">: <span className="receipt-paid-badge">PAID</span></b>
                      </div>
                    </div>
                  </div>

                  <div className="receipt-thank-you">
                    <h5>THANK YOU!</h5>
                    <p>Your payment has been received successfully.</p>
                    <p>We look forward to serving you.</p>
                  </div>
                </div>

                <div className="receipt-terms-col">
                  <div className="receipt-section-block">
                    <h5>TERMS &amp; CONDITIONS</h5>
                    <ul className="receipt-terms-list">
                      <li>This is a system generated receipt.</li>
                      <li>No signature is required.</li>
                      <li>For any queries, please contact us.</li>
                    </ul>
                  </div>

                  <div className="receipt-email-box">
                    <Mail size={18} className="receipt-mail-icon" />
                    <div>
                      <small>We've also sent the receipt to</small>
                      <b>{patientEmail}</b>
                    </div>
                  </div>

                  <div className="receipt-signatory">
                    <div className="receipt-sig-script">BloomLife</div>
                    <div className="receipt-sig-line" />
                    <strong>Authorised Signatory</strong>
                    <small>BloomLife Hospital</small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn light" onClick={() => setShowFinalReceipt(false)}>
              Back to Invoice
            </button>
            <button type="button" className="btn blue-gloss" onClick={() => window.print()}>
              <Printer size={15} /> Print Receipt
            </button>
            <button type="button" className="btn primary" onClick={onClose}>
              Close
            </button>
          </div>
        </ModalShell>
      );
    }

    return (
      <ModalShell title="Invoice Bill" onClose={onClose}>
        <div className="inv-screen-only">
          <div className="detail-grid">
            {[
              ["Invoice ID", selected.id],
              ["Patient", selected.patient],
              ...(selected.uhid ? [["UHID", selected.uhid]] : []),
              ...(selected.rxId ? [["Prescription ID", selected.rxId]] : []),
              ["Date", selected.date],
              ["Time", selected.time || "—"]
            ].map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <b>{v}</b>
              </div>
            ))}
          </div>
          {lineItems.length > 0 && (
            <>
              <h4>Billed Medicines</h4>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>No</th>
                      <th>Medicine</th>
                      <th>Qty</th>
                      <th>Rate</th>
                      <th style={{ textAlign: "right" }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((it, i) => {
                      const lineTot = Number(it.price || 0) * Number(it.qty || 1);
                      return (
                        <tr key={i}>
                          <td>{i + 1}</td>
                          <td><b>{it.name}</b></td>
                          <td>{it.qty}</td>
                          <td>{money(it.price || 0)}</td>
                          <td style={{ textAlign: "right" }}><b>{money(lineTot)}</b></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="invoice-summary-bar">
                <span>Sub Total : <b>{money(subTotal)}</b></span>
                {selected.gst !== undefined && <span>GST (5%) : <b>{money(selected.gst)}</b></span>}
                <span>Grand Total : <b>{money(selected.total)}</b></span>
              </div>
            </>
          )}
          {lineItems.length === 0 && (
            <div className="invoice-summary-bar">
              <span>Total Amount : <b>{money(selected.total)}</b></span>
            </div>
          )}
          {selected.paymentMethod && (
            <div className="paid-pill-banner">
              <CheckCircle2 size={15} />
              <span>
                Paid via <b>{selected.paymentMethod}</b>
                {selected.paymentRef ? ` · Ref: ${selected.paymentRef}` : ""}
              </span>
              <button
                type="button"
                className="btn coral-gloss paid-gen-btn"
                onClick={() => setShowFinalReceipt(true)}
              >
                <FileText size={13} /> Generate Bill
              </button>
            </div>
          )}
          <div className="modal-actions">
            <button type="button" className="btn light" onClick={() => window.print()}>
              <Printer size={15} /> Print
            </button>
            <button
              type="button"
              className="btn blue-gloss"
              onClick={() => {
                setPaidReceipt(null);
                setOpenMethod(null);
                setCashTendered(String(Math.ceil(Number(selected.total || 0))));
                setInsuranceForm((f) => ({ ...f, insuredName: selected.patient || "" }));
                setShowPayment(true);
              }}
            >
              <CreditCard size={15} /> Payment
            </button>
            <button type="button" className="btn primary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        {/* Professional A4 Portrait BloomLife Hospital Bill Print Layout */}
        <div className="inv-print-only">
          <div className="inv-print-sheet receipt-sheet">
            <div className="receipt-top-wrap">
              <div className="receipt-top">
                <img src={bloomLifeLogo} alt="BloomLife Hospital" className="receipt-logo-img" />
                <div className="receipt-title-block">
                  <h2>PHARMACY BILL</h2>
                  <div className="receipt-title-bar" />
                </div>
              </div>

              <div className="receipt-meta-grid">
                <div className="receipt-left-col">
                  <div className="receipt-section-block">
                    <h5>PATIENT DETAILS</h5>
                    <strong>{selected.patient}</strong>
                    {selected.uhid && <p>UHID: {selected.uhid}</p>}
                    <p>{selected.address || "12, Green Park Street, Anna Nagar"}</p>
                    {selected.phone && <p>{selected.phone}</p>}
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
                        <span>Invoice ID</span>
                        <b>: {selected.id}</b>
                      </div>
                      <div>
                        <span>Prescription ID</span>
                        <b>: {selected.rxId || "—"}</b>
                      </div>
                      <div>
                        <span>Date</span>
                        <b>: {selected.date}</b>
                      </div>
                      <div>
                        <span>Time</span>
                        <b>: {selected.time || "—"}</b>
                      </div>
                    </div>
                  </div>
                  <div className="receipt-magenta-line" />
                </div>
              </div>
            </div>

            <div className="receipt-middle-wrap">
              <h4 className="inv-print-med-heading">MEDICINE CHECKLIST</h4>

              <table className="inv-print-table receipt-table">
                <colgroup>
                  <col style={{ width: "58px" }} />
                  <col />
                  <col style={{ width: "96px" }} />
                  <col style={{ width: "108px" }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className="col-center">NO</th>
                    <th className="col-left">Medicine</th>
                    <th className="col-center">Qty</th>
                    <th className="col-center">Checklist</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.length > 0 ? (
                    lineItems.map((it, i) => (
                      <tr key={i}>
                        <td className="col-center">{i + 1}</td>
                        <td className="col-left">
                          <b>{it.name}</b>
                          {it.type ? <span className="inv-print-type"> ({it.type})</span> : ""}
                        </td>
                        <td className="col-center">{it.qty}</td>
                        <td className="col-center">
                          <span className="inv-tick-box" />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="col-center">1</td>
                      <td className="col-left"><b>Pharmacy Bill ({selected.id})</b></td>
                      <td className="col-center">1</td>
                      <td className="col-center">
                        <span className="inv-tick-box" />
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3} className="receipt-total-label">TOTAL MEDICINES</td>
                    <td className="receipt-total-val col-center">{lineItems.length || 1} Items</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="receipt-bottom-wrap">
              <div className="receipt-bottom-grid">
                <div className="receipt-section-block">
                  <h5>DISPENSING INSTRUCTIONS</h5>
                  <ul className="receipt-terms-list">
                    <li>Verify patient UHID and medicine strength before issuing.</li>
                    <li>Tick each medicine checkbox once packed at pharmacy counter.</li>
                    <li>Check expiry date and batch number prior to handover.</li>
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
                    <strong>Nurse / Receiver Signature</strong>
                    <small>Ward / Counter Verification</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {showPayment && (
          <div
            className="payment-popup-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShowPayment(false);
            }}
          >
            <div className="payment-popup glossy-card">
              <div className="payment-popup-head">
                <div>
                  <h3>Payment Method</h3>
                  <small>
                    {selected.id} · {selected.patient} · <b>{money(selected.total)}</b>
                  </small>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setShowPayment(false)}
                  aria-label="Close payment popup"
                >
                  <X size={16} />
                </button>
              </div>

              {paidReceipt ? (
                <div className="payment-success-box">
                  <CheckCircle2 size={36} className="success-icon-green" />
                  <h4>Payment Recorded</h4>
                  <p>
                    {money(selected.total)} paid via <b>{paidReceipt.method}</b>
                  </p>
                  <small className="muted">Ref ID: {paidReceipt.ref}</small>
                  <div className="payment-success-actions">
                    <button
                      type="button"
                      className="btn coral-gloss"
                      onClick={() => {
                        setShowPayment(false);
                        setShowFinalReceipt(true);
                      }}
                    >
                      <FileText size={14} /> Generate Bill
                    </button>
                    <button
                      type="button"
                      className="btn primary"
                      onClick={() => setShowPayment(false)}
                    >
                      <Check size={14} /> Done
                    </button>
                  </div>
                </div>
              ) : (
                <div className="payment-accordion-list">
                  {/* 1. Cash */}
                  <div className={`payment-acc-card ${openMethod === "cash" ? "open" : ""}`}>
                    <button
                      type="button"
                      className="payment-acc-trigger"
                      onClick={() => toggleMethod("cash")}
                    >
                      <span className="acc-left">
                        <Banknote size={17} />
                        <span>Cash</span>
                      </span>
                      <ChevronDown size={16} className="acc-chevron" />
                    </button>

                    {openMethod === "cash" && (
                      <form
                        className="payment-acc-body"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const ref = `CASH-${Date.now().toString().slice(-6)}`;
                          onPayBill && onPayBill(selected.id, "Cash", ref);
                          setPaidReceipt({ method: "Cash", ref });
                        }}
                      >
                        <div className="cash-amount-banner">
                          <span>Total Payable</span>
                          <strong>{money(selected.total)}</strong>
                        </div>

                        <div className="cash-presets">
                          {[
                            ["Exact", Math.ceil(Number(selected.total || 0))],
                            ["₹200", 200],
                            ["₹500", 500],
                            ["₹1,000", 1000],
                            ["₹2,000", 2000]
                          ].map(([lbl, val]) => (
                            <button
                              key={lbl}
                              type="button"
                              className={`btn ${Number(cashTendered) === val ? "primary" : "light"}`}
                              onClick={() => setCashTendered(String(val))}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>

                        <label>
                          Cash Received (₹) <em>*</em>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={cashTendered}
                            onChange={(e) => setCashTendered(e.target.value)}
                            required
                          />
                        </label>

                        <div className="cash-change-row">
                          <span>
                            {Number(cashTendered || 0) >= Number(selected.total || 0)
                              ? "Change to Return"
                              : "Balance Due"}
                          </span>
                          <b
                            className={
                              Number(cashTendered || 0) >= Number(selected.total || 0)
                                ? "sub-green"
                                : "sub-red"
                            }
                          >
                            {money(Math.abs(Number(cashTendered || 0) - Number(selected.total || 0)))}
                          </b>
                        </div>

                        <button
                          type="submit"
                          className="btn green-solid full-pay-btn"
                          disabled={Number(cashTendered || 0) < Number(selected.total || 0)}
                        >
                          <Check size={15} /> Payment Collected
                        </button>
                      </form>
                    )}
                  </div>

                  {/* 2. Online Payment */}
                  <div className={`payment-acc-card ${openMethod === "online" ? "open" : ""}`}>
                    <button
                      type="button"
                      className="payment-acc-trigger"
                      onClick={() => toggleMethod("online")}
                    >
                      <span className="acc-left">
                        <Globe size={17} />
                        <span>Online Payment</span>
                      </span>
                      <ChevronDown size={16} className="acc-chevron" />
                    </button>

                    {openMethod === "online" && (
                      <div className="payment-acc-body">
                        <div className="qr-scanner-card">
                          <DemoQrGraphic />
                          <div className="qr-meta">
                            <strong>Scan &amp; Pay {money(selected.total)}</strong>
                            <span>UPI ID: bloomlife.pharmacy@upi</span>
                            <div className="upi-apps">
                              <span>GPay</span>
                              <span>PhonePe</span>
                              <span>Paytm</span>
                              <span>BHIM</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn green-solid full-pay-btn"
                            onClick={() => {
                              const ref = `UPI-${Date.now().toString().slice(-6)}`;
                              onPayBill && onPayBill(selected.id, "Online Payment", ref);
                              setPaidReceipt({ method: "Online Payment", ref });
                            }}
                          >
                            <Check size={15} /> Payment Collected
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. Claim by Insurance */}
                  <div className={`payment-acc-card ${openMethod === "insurance" ? "open" : ""}`}>
                    <button
                      type="button"
                      className="payment-acc-trigger"
                      onClick={() => toggleMethod("insurance")}
                    >
                      <span className="acc-left">
                        <ShieldPlus size={17} />
                        <span>Claim by Insurance</span>
                      </span>
                      <ChevronDown size={16} className="acc-chevron" />
                    </button>

                    {openMethod === "insurance" && (
                      <form
                        className="payment-acc-body"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const ref = insuranceForm.claimRef.trim();
                          const label = `Claim by Insurance (${insuranceForm.provider})`;
                          onPayBill && onPayBill(selected.id, label, ref);
                          setPaidReceipt({ method: label, ref });
                        }}
                      >
                        <div className="cash-amount-banner">
                          <span>Claim Amount</span>
                          <strong>{money(selected.total)}</strong>
                        </div>

                        <label>
                          Insured / Patient Name <em>*</em>
                          <input
                            value={insuranceForm.insuredName}
                            onChange={(e) =>
                              setInsuranceForm((f) => ({ ...f, insuredName: e.target.value }))
                            }
                            placeholder="Enter insured person name"
                            required
                          />
                        </label>

                        <label>
                          Insurance Provider <em>*</em>
                          <select
                            value={insuranceForm.provider}
                            onChange={(e) =>
                              setInsuranceForm((f) => ({ ...f, provider: e.target.value }))
                            }
                            required
                          >
                            <option value="">Select insurance provider</option>
                            <option>Star Health Insurance</option>
                            <option>HDFC ERGO</option>
                            <option>ICICI Lombard</option>
                            <option>Care Health Insurance</option>
                            <option>New India Assurance</option>
                            <option>CGHS / ECHS</option>
                            <option>Other TPA</option>
                          </select>
                        </label>

                        <div className="card-split-2">
                          <label>
                            Policy / Card No. <em>*</em>
                            <input
                              value={insuranceForm.policyNo}
                              onChange={(e) =>
                                setInsuranceForm((f) => ({ ...f, policyNo: e.target.value }))
                              }
                              placeholder="e.g. POL-882341"
                              required
                            />
                          </label>
                          <label>
                            Claim / TPA Ref <em>*</em>
                            <input
                              value={insuranceForm.claimRef}
                              onChange={(e) =>
                                setInsuranceForm((f) => ({ ...f, claimRef: e.target.value }))
                              }
                              placeholder="e.g. CLM-10492"
                              required
                            />
                          </label>
                        </div>

                        <label>
                          Coverage Type <em>*</em>
                          <select
                            value={insuranceForm.coverage}
                            onChange={(e) =>
                              setInsuranceForm((f) => ({ ...f, coverage: e.target.value }))
                            }
                            required
                          >
                            <option>Cashless</option>
                            <option>Reimbursement</option>
                          </select>
                        </label>

                        <button type="submit" className="btn primary full-pay-btn">
                          <ShieldPlus size={15} /> Submit Insurance Claim ({money(selected.total)})
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </ModalShell>
    );
  }

  if (type === "settings") {
    return (
      <ModalShell title={titleMap.settings} onClose={onClose}>
        <p className="muted">BloomLife Hospital Pharmacy Dashboard · Local Browser Demo</p>
        <p>Logged in as <b>Dr. Smith</b>. All medicines, prescriptions, bills, and purchase orders are saved automatically in browser localStorage.</p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn danger-outline"
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
          >
            Reset Demo Data
          </button>
          <button type="button" className="btn primary" onClick={onClose}>
            Done
          </button>
        </div>
      </ModalShell>
    );
  }

  if (type === "adjust" && selected) {
    return (
      <ModalShell title={titleMap.adjust} onClose={onClose}>
        <p>
          <b>{selected.name}</b> ({selected.batch}) · Current stock: <b>{selected.stock}</b>
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAdjustStock(selected.id, Number(delta || 0));
            onClose();
          }}
        >
          <label>
            Adjustment quantity (+/-)
            <input
              type="number"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              placeholder="e.g. 20 or -5"
            />
          </label>
          <div className="modal-actions">
            <button type="button" className="btn light" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              <ShieldCheck size={15} /> Save Adjustment
            </button>
          </div>
        </form>
      </ModalShell>
    );
  }

  if (type === "medicine") {
    const handleSubmit = (e) => {
      e.preventDefault();
      onSaveMedicine({
        ...form,
        type: form.type || form.form || "Tablet",
        form: form.form || form.type || "Tablet",
        salePrice: Number(form.salePrice || form.mrp || form.purchase || 15)
      });
    };

    return (
      <ModalShell title={titleMap.medicine} onClose={onClose}>
        <form onSubmit={handleSubmit}>
          <h4>Medicine Information</h4>
          <div className="form-grid">
            <label>
              Medicine Name <em>*</em>
              <input
                value={form.name || ""}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Enter medicine name"
                required
              />
            </label>
            <label>
              Category <em>*</em>
              <select
                value={form.category || ""}
                onChange={(e) => set("category", e.target.value)}
                required
              >
                <option value="">Select category</option>
                {["Analgesic", "Antibiotic", "Antihistamine", "Supplement", "Diabetes", "Gastro", "Other"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Medicine Type <em>*</em>
              <select
                value={form.type || ""}
                onChange={(e) => set("type", e.target.value)}
                required
              >
                <option value="">Select type</option>
                {["Tablet", "Capsule", "Syrup", "Injection", "Ointment", "Drops"].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Strength <em>*</em>
              <input
                value={form.strength || ""}
                onChange={(e) => set("strength", e.target.value)}
                placeholder="e.g. 650mg"
                required
              />
            </label>
            <label>
              Form <em>*</em>
              <select
                value={form.form || form.type || ""}
                onChange={(e) => set("form", e.target.value)}
                required
              >
                <option value="">Select form</option>
                {["Tablet", "Capsule", "Bottle", "Vial", "Tube", "Sachet"].map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>
            <label>
              Description
              <input
                value={form.description || ""}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Enter description (optional)"
              />
            </label>
          </div>

          <h4>Inventory Details</h4>
          <div className="form-grid">
            <label>
              Batch Number <em>*</em>
              <input
                value={form.batch || ""}
                onChange={(e) => set("batch", e.target.value)}
                placeholder="e.g. PARA650-0524"
                required
              />
            </label>
            <label>
              Rack / Location <em>*</em>
              <input
                value={form.rack || ""}
                onChange={(e) => set("rack", e.target.value)}
                placeholder="e.g. A-12"
                required
              />
            </label>
            <label>
              Current Stock <em>*</em>
              <input
                type="number"
                min="0"
                value={form.stock ?? ""}
                onChange={(e) => set("stock", e.target.value)}
                placeholder="e.g. 120"
                required
              />
            </label>
            <label>
              Expiry Date <em>*</em>
              <input
                type="date"
                value={form.expiry || ""}
                onChange={(e) => set("expiry", e.target.value)}
                required
              />
            </label>
            <label>
              Minimum Stock Level <em>*</em>
              <input
                type="number"
                min="0"
                value={form.min ?? ""}
                onChange={(e) => set("min", e.target.value)}
                placeholder="e.g. 20"
                required
              />
            </label>
            <label>
              Status <em>*</em>
              <select
                className="status-select-green"
                value={form.status || "In Stock"}
                onChange={(e) => set("status", e.target.value)}
                required
              >
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Critical">Critical</option>
              </select>
            </label>
          </div>

          <h4>Purchase Details</h4>
          <div className="form-grid">
            <label>
              Purchase Price (₹) <em>*</em>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.purchase ?? ""}
                onChange={(e) => set("purchase", e.target.value)}
                placeholder="e.g. 12.50"
                required
              />
            </label>
            <label>
              MRP (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.mrp ?? ""}
                onChange={(e) => set("mrp", e.target.value)}
                placeholder="e.g. 20.00"
              />
            </label>
            <label>
              Supplier
              <select
                value={form.supplier || ""}
                onChange={(e) => set("supplier", e.target.value)}
              >
                <option value="">Select supplier</option>
                {["Medico Labs", "Apex Pharma", "HealthPlus", "CureWell"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Purchase Date
              <input
                type="date"
                value={form.purchaseDate || ""}
                onChange={(e) => set("purchaseDate", e.target.value)}
              />
            </label>
            <label>
              Invoice Number
              <input
                value={form.invoiceNo || ""}
                onChange={(e) => set("invoiceNo", e.target.value)}
                placeholder="e.g. INV-0524"
              />
            </label>
            <label>
              Notes
              <input
                value={form.notes || ""}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="Enter any additional notes"
              />
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn light" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              <Save size={15} /> Save Medicine
            </button>
          </div>
        </form>
      </ModalShell>
    );
  }

  return null;
}

function ModalShell({ title, onClose, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
