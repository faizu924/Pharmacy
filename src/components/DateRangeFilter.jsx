import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

export const PERIOD_OPTIONS = ["Today", "Week", "Month", "Yearly"];

export function getDateRangeForFilter(period, offset = 0) {
  const now = new Date();
  let start = new Date(now);
  let end = new Date(now);
  let prevStart = new Date(now);
  let prevEnd = new Date(now);

  if (period === "Today") {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 23, 59, 59, 999);
    prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - 1);
    prevEnd = new Date(end);
    prevEnd.setDate(prevEnd.getDate() - 1);
  } else if (period === "Week") {
    const day = now.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon + offset * 7, 0, 0, 0, 0);
    end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - 7);
    prevEnd = new Date(end);
    prevEnd.setDate(prevEnd.getDate() - 7);
  } else if (period === "Month") {
    start = new Date(now.getFullYear(), now.getMonth() + offset, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 0, 23, 59, 59, 999);
    prevStart = new Date(now.getFullYear(), now.getMonth() + offset - 1, 1, 0, 0, 0, 0);
    prevEnd = new Date(now.getFullYear(), now.getMonth() + offset, 0, 23, 59, 59, 999);
  } else {
    // Yearly
    start = new Date(now.getFullYear() + offset, 0, 1, 0, 0, 0, 0);
    end = new Date(now.getFullYear() + offset, 11, 31, 23, 59, 59, 999);
    prevStart = new Date(now.getFullYear() + offset - 1, 0, 1, 0, 0, 0, 0);
    prevEnd = new Date(now.getFullYear() + offset - 1, 11, 31, 23, 59, 59, 999);
  }

  const fmtShort = (d) =>
    d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  let label = "";
  if (period === "Today") {
    label = fmtShort(start);
  } else if (period === "Week") {
    label = `${fmtShort(start)} – ${fmtShort(end)}`;
  } else if (period === "Month") {
    label = start.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  } else {
    label = String(start.getFullYear());
  }

  return { start, end, prevStart, prevEnd, label };
}

export function parseRecordDate(dateStr) {
  if (!dateStr) return null;
  if (dateStr instanceof Date) return Number.isNaN(dateStr.getTime()) ? null : dateStr;
  const s = String(dateStr).trim();
  // DD/MM/YYYY
  const slashMatch = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (slashMatch) {
    const [, dd, mm, yyyy] = slashMatch;
    const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export default function DateRangeFilter({
  value = { period: "Month", offset: 0 },
  onChange,
  ariaLabel = "Date range filter"
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const period = PERIOD_OPTIONS.includes(value?.period) ? value.period : "Month";
  const offset = Number(value?.offset || 0);
  const isCurrent = offset >= 0;

  const { label } = getDateRangeForFilter(period, offset);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePrev = () => {
    onChange?.({ period, offset: offset - 1 });
  };

  const handleNext = () => {
    if (isCurrent) return;
    onChange?.({ period, offset: Math.min(0, offset + 1) });
  };

  const handleSelectPeriod = (nextPeriod) => {
    setOpen(false);
    onChange?.({ period: nextPeriod, offset: 0 });
  };

  return (
    <div className="compact-date-filter" ref={wrapRef} title={label}>
      <button
        type="button"
        className="cdf-chevron-btn"
        onClick={handlePrev}
        aria-label={`Previous ${period.toLowerCase()}`}
        title={`Previous (${label})`}
      >
        <ChevronLeft size={14} />
      </button>

      <div className="cdf-dropdown">
        <button
          type="button"
          className="cdf-trigger"
          onClick={() => setOpen((o) => !o)}
          aria-label={ariaLabel}
          aria-expanded={open}
          title={label}
        >
          <span className="cdf-trigger-label">{period}</span>
          <ChevronDown size={13} className={`cdf-caret ${open ? "open" : ""}`} />
        </button>

        {open && (
          <div className="cdf-menu" role="listbox" aria-label={ariaLabel}>
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={opt === period}
                className={`cdf-option ${opt === period ? "active" : ""}`}
                onClick={() => handleSelectPeriod(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        className="cdf-chevron-btn"
        onClick={handleNext}
        disabled={isCurrent}
        aria-label={`Next ${period.toLowerCase()}`}
        title={isCurrent ? `Current ${period.toLowerCase()} (${label})` : `Next (${label})`}
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
