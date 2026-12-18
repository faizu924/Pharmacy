import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export function buildPosPdfFilename(billNo) {
  const raw = String(billNo || "0001").trim();
  const cleaned = raw
    .replace(/^bill[\s/_-]*/i, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `BloomLife_POS_Bill_${cleaned || "Report"}.pdf`;
}

function fmtCurrency(val) {
  return `₹${Number(val || 0).toFixed(2)}`;
}

export function createPosPdfDocument(payload, assets = {}) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
    compress: true
  });

  const { regularB64, boldB64, logo } = assets;
  const hasUnicodeFont = Boolean(regularB64 && boldB64);

  if (hasUnicodeFont) {
    doc.addFileToVFS("DejaVuSans.ttf", regularB64);
    doc.addFont("DejaVuSans.ttf", "DejaVuSans", "normal");
    doc.addFileToVFS("DejaVuSans-Bold.ttf", boldB64);
    doc.addFont("DejaVuSans-Bold.ttf", "DejaVuSans", "bold");
    doc.setFont("DejaVuSans", "normal");
  } else {
    doc.setFont("helvetica", "normal");
  }

  const fontName = hasUnicodeFont ? "DejaVuSans" : "helvetica";
  const pageWidth = doc.internal.pageSize.getWidth(); // 297
  const pageHeight = doc.internal.pageSize.getHeight(); // 210
  const margin = 13;
  const contentWidth = pageWidth - margin * 2; // 271

  const {
    hospital = {},
    billNo = "",
    billDate = "",
    patientUhid = "—",
    patientName = "Walk-in Patient",
    paymentTerms = "Cash",
    salesPerson = "Not Specified",
    generatedStamp = "",
    items = [],
    summary = { totalItems: 0, totalQty: 0, sub: 0, taxAmt: 0, grand: 0 },
    payment = {}
  } = payload;

  const hospName = hospital.name || "BloomLife Hospital";
  const hospAddress =
    hospital.address || "123, Health City Road, Nungambakkam, Chennai - 600034, Tamil Nadu, India";
  const hospContact =
    hospital.contact || "Tel: +91 44 1234 5678 | info@bloomlifehospital.com | www.bloomlifehospital.com";

  let cursorY = margin;

  // --- SECTION 1: HOSPITAL HEADER ---
  let textStartX = margin;
  if (logo?.dataUrl) {
    const logoH = 12.5;
    const logoW = Math.min(34, logoH * (logo.ratio || 2.3));
    doc.addImage(logo.dataUrl, "PNG", margin, cursorY, logoW, logoH);
    textStartX = margin + logoW + 4;
  }

  doc.setFont(fontName, "bold");
  doc.setFontSize(14);
  doc.setTextColor(15, 41, 77);
  doc.text(hospName, textStartX, cursorY + 4.5);

  doc.setFont(fontName, "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(hospAddress, textStartX, cursorY + 8.5);
  doc.text(hospContact, textStartX, cursorY + 12.2);
  if (hospital.gstin || hospital.drugLicense) {
    const regParts = [];
    if (hospital.gstin) regParts.push(`GSTIN: ${hospital.gstin}`);
    if (hospital.drugLicense) regParts.push(`Drug Lic. No: ${hospital.drugLicense}`);
    doc.text(regParts.join("   |   "), textStartX, cursorY + 15.8);
  }

  const metaRightX = pageWidth - margin;
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Department: ${hospital.department || "OP Pharmacy"}`, metaRightX, cursorY + 4, { align: "right" });
  doc.text(`Bill Ref: ${billNo}`, metaRightX, cursorY + 8, { align: "right" });
  doc.text(`Report Date: ${generatedStamp}`, metaRightX, cursorY + 12, { align: "right" });

  cursorY += hospital.gstin || hospital.drugLicense ? 18 : 15;
  doc.setDrawColor(15, 41, 77);
  doc.setLineWidth(0.6);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);

  // Centered Report Title
  cursorY += 5.5;
  doc.setFont(fontName, "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(15, 41, 77);
  doc.text("PHARMACY POS REPORT", pageWidth / 2, cursorY, { align: "center" });

  cursorY += 2.5;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);

  // --- SECTION 2: BILL AND PATIENT DETAILS ---
  cursorY += 3.5;
  const infoBoxH = 17.5;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, cursorY, contentWidth, infoBoxH, 1.5, 1.5, "FD");

  const col1X = margin + 4;
  const col1ValX = margin + 126;
  const col2X = margin + contentWidth / 2 + 4;
  const col2ValX = pageWidth - margin - 4;

  const leftRows = [
    ["Bill Number", billNo],
    ["Bill Date", billDate],
    ["Patient UHID / Mobile", patientUhid || "—"]
  ];
  const rightRows = [
    ["Patient Name", patientName || "Walk-in Patient"],
    ["Payment Terms", paymentTerms],
    ["Sales Person", salesPerson || "Not Specified"]
  ];

  doc.setFontSize(8.2);
  leftRows.forEach(([lbl, val], idx) => {
    const rowY = cursorY + 5 + idx * 5;
    doc.setFont(fontName, "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(lbl, col1X, rowY);
    doc.setFont(fontName, "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(String(val), col1ValX, rowY, { align: "right" });
  });

  rightRows.forEach(([lbl, val], idx) => {
    const rowY = cursorY + 5 + idx * 5;
    doc.setFont(fontName, "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(lbl, col2X, rowY);
    doc.setFont(fontName, "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(String(val), col2ValX, rowY, { align: "right" });
  });

  cursorY += infoBoxH + 5;

  // --- SECTION 3: ITEM DETAILS TABLE ---
  doc.setFont(fontName, "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(15, 41, 77);
  doc.text("ITEM DETAILS", margin, cursorY);
  cursorY += 2.2;

  const itemBody =
    items.length === 0
      ? [["1", "—", "No items in current POS bill.", "—", "—", "—", fmtCurrency(0), fmtCurrency(0), "0", "0%", fmtCurrency(0)]]
      : items.map((r, idx) => {
          const rowAmt =
            Number(r.price || 0) * Number(r.qty || 0) * (1 + Number(r.tax || 0) / 100);
          return [
            String(idx + 1),
            String(r.code || "—"),
            String(r.name || "—"),
            String(r.batch || "—"),
            String(r.exp || "—"),
            String(r.oldStock || "No"),
            fmtCurrency(r.mrp),
            fmtCurrency(r.price),
            String(r.qty || 0),
            `${Number(r.tax || 0)}%`,
            fmtCurrency(rowAmt)
          ];
        });

  autoTable(doc, {
    startY: cursorY,
    margin: { top: margin, left: margin, right: margin, bottom: 16 },
    showHead: "everyPage",
    rowPageBreak: "avoid",
    theme: "grid",
    head: [
      [
        "S.No",
        "Item Code",
        "Item Name",
        "Batch No",
        "Expiry Date",
        "Old Stock",
        "MRP (₹)",
        "Selling Price (₹)",
        "Qty",
        "Tax (%)",
        "Final Amount (₹)"
      ]
    ],
    body: itemBody,
    styles: {
      font: fontName,
      fontSize: 8.2,
      cellPadding: { top: 2.1, right: 2.3, bottom: 2.1, left: 2.3 },
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
      overflow: "linebreak",
      valign: "middle"
    },
    headStyles: {
      fillColor: [15, 41, 77],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      lineColor: [15, 41, 77],
      halign: "left"
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 11, halign: "center" },
      1: { cellWidth: 20, halign: "left" },
      2: { cellWidth: 64, halign: "left", fontStyle: "bold" },
      3: { cellWidth: 26, halign: "left" },
      4: { cellWidth: 24, halign: "left" },
      5: { cellWidth: 18, halign: "center" },
      6: { cellWidth: 21, halign: "right" },
      7: { cellWidth: 25, halign: "right" },
      8: { cellWidth: 14, halign: "right" },
      9: { cellWidth: 17, halign: "right" },
      10: { cellWidth: 31, halign: "right", fontStyle: "bold" }
    },
    didParseCell: (hookData) => {
      if (hookData.section === "head") {
        if (hookData.column.index === 0 || hookData.column.index === 5) {
          hookData.cell.styles.halign = "center";
        } else if (hookData.column.index >= 6) {
          hookData.cell.styles.halign = "right";
        }
      }
    }
  });

  let afterTableY = (doc.lastAutoTable?.finalY || cursorY) + 5;

  // --- SECTIONS 4, 5 & SIGNATURE BLOCK (Keep together cleanly) ---
  const neededBottomHeight = 68;
  const footerReservedTop = pageHeight - 16; // 194mm

  if (afterTableY + neededBottomHeight > footerReservedTop) {
    doc.addPage();
    afterTableY = margin + 2;
  }

  const payTableW = 158;
  const sumGap = 8;
  const sumBoxX = margin + payTableW + sumGap;
  const sumBoxW = contentWidth - payTableW - sumGap;

  doc.setFont(fontName, "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(15, 41, 77);
  doc.text("PAYMENT COLLECTION", margin, afterTableY);
  doc.text("BILL SUMMARY", sumBoxX, afterTableY);

  const sectionRowY = afterTableY + 2.2;

  const cashNum = Number(payment.cashNum || 0);
  const upiNum = Number(payment.upiNum || 0);
  const cardNum = Number(payment.cardNum || 0);
  const insNum = Number(payment.insNum || 0);
  const totalCollectedAmt = Number(payment.totalCollectedAmt || 0);
  const cashBalance = Number(payment.cashBalance || 0);
  const outstandingAmt = Number(payment.outstandingAmt || 0);
  const paymentStatusLabel = payment.paymentStatusLabel || "Pending";

  autoTable(doc, {
    startY: sectionRowY,
    margin: { left: margin, right: pageWidth - margin - payTableW, bottom: 16 },
    tableWidth: payTableW,
    theme: "grid",
    head: [["Payment Mode", "Reference / Denomination", "Amount (₹)"]],
    body: [
      ["Cash", `Denomination: ${payment.cashDenom || "—"}`, fmtCurrency(cashNum)],
      ["UPI", upiNum > 0 ? String(payment.upiRef || "—") : "—", fmtCurrency(upiNum)],
      ["Card", cardNum > 0 ? String(payment.cardRef || "—") : "—", fmtCurrency(cardNum)],
      ["Insurance", insNum > 0 ? String(payment.insRef || "—") : "—", fmtCurrency(insNum)],
      ["Total Amount Collected", "", fmtCurrency(totalCollectedAmt)],
      [
        cashBalance > 0 ? "Change Payable" : "Outstanding Balance",
        "",
        fmtCurrency(cashBalance > 0 ? cashBalance : outstandingAmt)
      ],
      ["Payment Status", "", paymentStatusLabel]
    ],
    styles: {
      font: fontName,
      fontSize: 8.1,
      cellPadding: { top: 1.7, right: 2.4, bottom: 1.7, left: 2.4 },
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.2
    },
    headStyles: {
      fillColor: [15, 41, 77],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      lineColor: [15, 41, 77]
    },
    columnStyles: {
      0: { cellWidth: 48, fontStyle: "bold" },
      1: { cellWidth: 74 },
      2: { cellWidth: 36, halign: "right" }
    },
    didParseCell: (hookData) => {
      if (hookData.section === "head" && hookData.column.index === 2) {
        hookData.cell.styles.halign = "right";
      }
      if (hookData.section === "body" && hookData.row.index >= 4) {
        hookData.cell.styles.fillColor = [241, 245, 249];
        hookData.cell.styles.fontStyle = "bold";
      }
    }
  });

  const payFinalY = doc.lastAutoTable?.finalY || sectionRowY + 42;

  const sumBoxH = Math.max(41, payFinalY - sectionRowY);
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(sumBoxX, sectionRowY, sumBoxW, sumBoxH, 1.5, 1.5, "FD");

  const summaryRows = [
    ["Total Items", String(summary.totalItems)],
    ["Total Quantity", String(summary.totalQty)],
    ["Subtotal Before Tax", fmtCurrency(summary.sub)],
    ["Total Tax Amount", fmtCurrency(summary.taxAmt)]
  ];

  doc.setFontSize(8.5);
  summaryRows.forEach(([lbl, val], idx) => {
    const sy = sectionRowY + 6 + idx * 6.5;
    doc.setFont(fontName, "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(lbl, sumBoxX + 5, sy);
    doc.setFont(fontName, "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(val, sumBoxX + sumBoxW - 5, sy, { align: "right" });
    doc.setDrawColor(241, 245, 249);
    doc.line(sumBoxX + 4, sy + 2, sumBoxX + sumBoxW - 4, sy + 2);
  });

  const gtY = sectionRowY + sumBoxH - 9.5;
  doc.setFillColor(233, 239, 248);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(sumBoxX + 3.5, gtY, sumBoxW - 7, 7.5, 1, 1, "FD");
  doc.setFont(fontName, "bold");
  doc.setFontSize(9.8);
  doc.setTextColor(15, 41, 77);
  doc.text("Grand Total Payable", sumBoxX + 6.5, gtY + 5.1);
  doc.text(fmtCurrency(summary.grand), sumBoxX + sumBoxW - 6.5, gtY + 5.1, { align: "right" });

  // --- SECTION 6: GENERATED INFO + SIGNATURES ---
  const sigTopY = Math.max(payFinalY, sectionRowY + sumBoxH) + 5;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(margin, sigTopY, pageWidth - margin, sigTopY);

  doc.setFontSize(8);
  doc.setFont(fontName, "normal");
  doc.setTextColor(71, 85, 105);
  doc.text(`Generated Date & Time: ${generatedStamp}`, margin, sigTopY + 4.5);
  doc.text(
    `Generated By: ${salesPerson || "OP Pharmacy Counter"}`,
    pageWidth - margin,
    sigTopY + 4.5,
    { align: "right" }
  );

  const lineY = sigTopY + 14.5;
  const sigLeftCenter = margin + 60;
  const sigRightCenter = pageWidth - margin - 60;
  doc.setDrawColor(100, 116, 139);
  doc.line(sigLeftCenter - 32, lineY, sigLeftCenter + 32, lineY);
  doc.line(sigRightCenter - 32, lineY, sigRightCenter + 32, lineY);

  doc.setFont(fontName, "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(15, 41, 77);
  doc.text("Prepared By", sigLeftCenter, lineY + 3.8, { align: "center" });
  doc.text("Authorized Signature", sigRightCenter, lineY + 3.8, { align: "center" });

  doc.setFont(fontName, "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(salesPerson || "Counter Pharmacist", sigLeftCenter, lineY + 7.2, { align: "center" });
  doc.text(`${hospName} Pharmacy`, sigRightCenter, lineY + 7.2, { align: "center" });

  // --- SINGLE CLEAN FOOTER PER PAGE (Page X of Y) ---
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const footLineY = pageHeight - 12;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.line(margin, footLineY, pageWidth - margin, footLineY);

    doc.setFont(fontName, "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("Computer Generated Report  |  OP Pharmacy Division", margin, footLineY + 4.5);

    doc.setFont(fontName, "bold");
    doc.setTextColor(51, 65, 85);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, footLineY + 4.5, { align: "right" });
  }

  return doc;
}
