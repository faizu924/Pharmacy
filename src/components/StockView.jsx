import React, { useMemo, useState } from "react";
import { Download, Plus, Printer, RefreshCw, Search } from "lucide-react";
import { daysLeft, formatDate } from "../data/mockData";

export default function StockView({ medicines, updateStock, openModal, notify }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Categories");

  const filtered = useMemo(
    () =>
      medicines.filter(
        (m) =>
          (m.name + " " + m.batch + " " + m.rack).toLowerCase().includes(query.toLowerCase()) &&
          (category === "All Categories" || m.category === category)
      ),
    [medicines, query, category]
  );

  const columns = useMemo(() => {
    const expirySoon = [];
    const upcomingSoon = [];
    const freshStock = [];
    filtered.forEach((m) => {
      const left = daysLeft(m.expiry);
      if (left <= 30) expirySoon.push(m);
      else if (left <= 180) upcomingSoon.push(m);
      else freshStock.push(m);
    });
    return [
      { title: "Expiry Soon", range: "( 5 to 10 Days )", items: expirySoon, expCls: "red" },
      { title: "Upcoming Soon", range: "( 2 to 3 Months )", items: upcomingSoon, expCls: "normal" },
      { title: "Fresh Stock", range: "( 1 to 3 Years )", items: freshStock, expCls: "green" }
    ];
  }, [filtered]);

  const handleDownload = () => {
    const csv =
      "Medicine,Batch,Stock,Expiry,Rack\n" +
      filtered.map((m) => `${m.name},${m.batch},${m.stock},${m.expiry},${m.rack}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "stock-management.csv";
    a.click();
    notify("Stock report downloaded");
  };

  return (
    <div className="subpage">
      <div className="page-heading">
        <div>
          <h1>Stock Management</h1>
          <span className="sub-inline-block">Stock in , Stock out adjust all in one view</span>
        </div>
        <div className="subpage-actions">
          <button type="button" className="btn" onClick={handleDownload}>
            <Download size={15} /> Download
          </button>
          <button type="button" className="btn" onClick={() => window.print()}>
            <Printer size={15} /> Print
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => openModal("adjust", filtered[0] || medicines[0])}
          >
            <Plus size={15} /> Add Stock
          </button>
        </div>
      </div>

      <div className="toolbar stock-toolbar">
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter stock category">
          <option>All Categories</option>
          {["Analgesic", "Antibiotic", "Antihistamine", "Supplement", "Diabetes", "Gastro"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <div className="searchbox filled">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search medicine, batch"
          />
        </div>

        <button
          type="button"
          className="icon-btn refresh"
          title="Reset filters"
          onClick={() => {
            setQuery("");
            setCategory("All Categories");
          }}
        >
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="stock-kanban">
        {columns.map((col) => (
          <section className="panel stock-col" key={col.title}>
            <div className="stock-col-head">
              <h3>{col.title}</h3>
              <span>{col.range}</span>
            </div>

            <div className="stock-col-list">
              {col.items.map((m) => (
                <div className="stock-item-card" key={m.id}>
                  <div className="stock-item-title">
                    <i className="red-dot" />
                    <strong>{m.name}</strong>
                  </div>
                  <div className="stock-item-meta">
                    <div>Batch : <span>{m.batch}</span></div>
                    <div className="stock-qty-row">
                      <span>Qty : <b>{m.stock} {m.unitLabel || "strips"}</b></span>
                      <div className="mini-adjust">
                        <button type="button" onClick={() => updateStock(m.id, -1)} aria-label="Decrease stock">−</button>
                        <button type="button" onClick={() => updateStock(m.id, 1)} aria-label="Increase stock">+</button>
                      </div>
                    </div>
                    <div>
                      Expiry :{" "}
                      <span className={`exp-text ${col.expCls}`}>
                        {formatDate(m.expiry)}
                      </span>
                    </div>
                    <div>Rack : <span>{m.rack}</span></div>
                  </div>
                </div>
              ))}
              {col.items.length === 0 && (
                <p className="empty">No medicines in this expiry window.</p>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
