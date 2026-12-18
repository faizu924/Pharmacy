import React, { useRef } from "react";
import { ArrowLeft, FileSpreadsheet, FileText, Paperclip, RefreshCw, Upload, X } from "lucide-react";

export function exportToCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ModHeader({ backLabel, onBack, title, rightActions }) {
  return (
    <div className="erp-mod-header">
      <div>
        <button type="button" className="po-back-text-btn" onClick={onBack}>
          <ArrowLeft size={14} /> {backLabel}
        </button>
        <h2 className="erp-mod-title">{title}</h2>
      </div>
      <div className="erp-mod-actions">{rightActions}</div>
    </div>
  );
}

export function ReportExportButtons({
  onExcel,
  onPdf,
  onRefresh,
  refreshLabel = "Generate / Refresh"
}) {
  return (
    <>
      <button type="button" className="erp-btn-excel" onClick={onExcel}>
        <FileSpreadsheet size={14} /> Export to Excel
      </button>
      <button type="button" className="erp-btn-pdf" onClick={onPdf}>
        <FileText size={14} /> Export to PDF
      </button>
      {onRefresh && (
        <button type="button" className="erp-btn-primary" onClick={onRefresh}>
          <RefreshCw size={14} /> {refreshLabel}
        </button>
      )}
    </>
  );
}

export function KpiStrip({ items }) {
  return (
    <div className="erp-kpi-strip">
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div key={idx} className={`erp-kpi-card tone-${item.tone || "blue"}`}>
            <div className="erp-kpi-top">
              <span className={`erp-kpi-ico tone-${item.tone || "blue"}`}>
                <Icon size={17} />
              </span>
              <div className="erp-kpi-main">
                <small>{item.label}</small>
                <strong>{item.value}</strong>
              </div>
            </div>
            {(item.subLeft || item.subRight) && (
              <div className="erp-kpi-subs">
                <span>{item.subLeft}</span>
                <span>{item.subRight}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function AttachmentsBox({ files, onAddFiles, onRemoveFile }) {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const picked = Array.from(e.target.files || []).map((f) => ({
      name: f.name,
      size: `${Math.max(1, Math.round(f.size / 1024))} KB`
    }));
    if (picked.length > 0) onAddFiles(picked);
    e.target.value = "";
  };

  return (
    <div className="erp-card erp-attach-card">
      <div className="erp-attach-head">
        <span className="erp-sec-ico purple">
          <Paperclip size={13} />
        </span>
        <div>
          <h4>Attachments</h4>
          <small className="muted">Upload related documents</small>
        </div>
      </div>

      <div className="erp-attach-body">
        <div
          className="erp-dropzone"
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
        >
          <span className="erp-upload-ico">
            <Upload size={15} />
          </span>
          <span>Drag &amp; Drop file here or</span>
          <button
            type="button"
            className="erp-browse-btn"
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            Browse Files
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="po-hidden-picker"
            onChange={handleChange}
          />
        </div>

        <div className="erp-file-list">
          {files.map((f, i) => (
            <div key={`${f.name}-${i}`} className="erp-file-chip">
              <FileText size={14} className="erp-file-ico" />
              <span className="erp-file-name">{f.name}</span>
              <small>{f.size}</small>
              <button
                type="button"
                className="erp-file-rm"
                onClick={() => onRemoveFile(i)}
                title="Remove file"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function NotesBox({ value, onChange, title = "Notes", subtitle = "(Optional)" }) {
  return (
    <div className="erp-card">
      <div className="erp-card-title-row">
        <h4>
          {title} <small className="muted">{subtitle}</small>
        </h4>
      </div>
      <textarea
        className="erp-notes-area"
        maxLength={500}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter additional notes (optional)"
      />
      <div className="erp-char-count">{(value || "").length} / 500</div>
    </div>
  );
}

export function DonutChartCard({ title, centerValue, centerLabel, segments }) {
  const total = segments.reduce((s, x) => s + Number(x.value || 0), 0) || 1;
  const r = 42;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="erp-card erp-chart-card">
      <h4 className="erp-chart-title">{title}</h4>
      <div className="erp-donut-wrap">
        <svg viewBox="0 0 116 116" className="erp-donut-svg">
          <circle cx="58" cy="58" r={r} fill="none" stroke="#eef2f6" strokeWidth="16" />
          {segments.map((seg, i) => {
            const len = (Number(seg.value || 0) / total) * c;
            const dashOffset = -offset;
            offset += len;
            return (
              <circle
                key={i}
                cx="58"
                cy="58"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="16"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 58 58)"
              />
            );
          })}
          <text x="58" y="54" textAnchor="middle" className="erp-donut-num">
            {centerValue}
          </text>
          <text x="58" y="69" textAnchor="middle" className="erp-donut-lbl">
            {centerLabel}
          </text>
        </svg>

        <div className="erp-donut-legend">
          {segments.map((seg, i) => (
            <div key={i} className="erp-legend-row">
              <span className="erp-leg-dot" style={{ background: seg.color }} />
              <span className="erp-leg-name">{seg.label}</span>
              <b className="erp-leg-val">
                {seg.display ?? `${seg.value} (${Math.round((seg.value / total) * 100)}%)`}
              </b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HorizontalBarsCard({ title, items }) {
  const maxVal = Math.max(...items.map((i) => Number(i.value || 0)), 1);
  return (
    <div className="erp-card erp-chart-card">
      <h4 className="erp-chart-title">{title}</h4>
      <div className="erp-hbars">
        {items.map((it, idx) => (
          <div key={idx} className="erp-hbar-row">
            <span className="erp-hbar-lbl">{it.label}</span>
            <div className="erp-hbar-track">
              <div
                className="erp-hbar-fill"
                style={{
                  width: `${Math.max(12, Math.round((it.value / maxVal) * 100))}%`,
                  background: it.color
                }}
              />
            </div>
            <b className="erp-hbar-val">₹ {Number(it.amount || it.value).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VerticalBarsCard({ title, items }) {
  const maxVal = Math.max(...items.map((i) => Number(i.value || 0)), 1);
  return (
    <div className="erp-card erp-chart-card">
      <h4 className="erp-chart-title">{title}</h4>
      <div className="erp-vbars">
        {items.map((it, idx) => (
          <div key={idx} className="erp-vbar-col">
            <small className="erp-vbar-top">{it.shortLabel}</small>
            <div className="erp-vbar-track">
              <div
                className="erp-vbar-fill"
                style={{ height: `${Math.max(18, Math.round((it.value / maxVal) * 100))}%` }}
              />
            </div>
            <span className="erp-vbar-name">{it.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
