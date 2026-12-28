import React, { useMemo, useState } from "react";
import { ArrowRight, Download, Plus, Printer, RefreshCw, Search, X } from "lucide-react";
import { daysLeft, formatDate } from "../data/mockData";

export default function StockView({ medicines, purchases = [], updateStock, openModal, notify }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [showDistributorStock, setShowDistributorStock] = useState(false);
  const [distQuery, setDistQuery] = useState("");

  const distributorStockList = useMemo(() => {
    const map = new Map();
    purchases.forEach((p) => {
      const distName = String(p.supplier || "Unknown Distributor").trim();
      const key = distName.toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          name: distName,
          totalQty: 0,
          items: []
        });
      }
      const entry = map.get(key);
      const qty = Number(p.qty || 0);
      entry.totalQty += qty;
      entry.items.push({
        id: p.id,
        medicine: p.medicine || "Medicine",
        batch: p.batch || "—",
        qty,
        date: p.date || "—",
        expiry: p.expiry || "—"
      });
    });
    return Array.from(map.values());
  }, [purchases]);

  const filteredDistributors = useMemo(() => {
    const q = distQuery.trim().toLowerCase();
    if (!q) return distributorStockList;
    return distributorStockList.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.items.some(
          (it) =>
            it.medicine.toLowerCase().includes(q) ||
            String(it.batch).toLowerCase().includes(q)
        )
    );
  }, [distributorStockList, distQuery]);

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
        <div className="stock-head-right">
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
          <button
            type="button"
            className="po-view-all-btn stock-view-all-btn"
            onClick={() => {
              setDistQuery("");
              setShowDistributorStock(true);
            }}
          >
            View All <ArrowRight size={13} />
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

      {showDistributorStock && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setShowDistributorStock(false)}
        >
          <div className="modal po-dist-modal">
            <div className="modal-head">
              <div className="po-dist-modal-title">
                <h3>Distributor Stock Supply</h3>
                <span className="po-dist-count-badge">{distributorStockList.length}</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowDistributorStock(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="po-dist-search-wrap">
                <Search size={14} />
                <input
                  type="text"
                  placeholder="Search distributor, medicine, or batch..."
                  value={distQuery}
                  onChange={(e) => setDistQuery(e.target.value)}
                />
              </div>

              {filteredDistributors.length === 0 ? (
                <div className="empty">No distributor stock records found.</div>
              ) : (
                <div className="stock-dist-list">
                  {filteredDistributors.map((d) => (
                    <div className="stock-dist-card" key={d.name}>
                      <div className="stock-dist-card-head">
                        <strong>{d.name}</strong>
                        <span className="stock-dist-total">
                          Total Stock Given: <b>{d.totalQty.toLocaleString("en-IN")}</b>
                        </span>
                      </div>
                      <div className="table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Medicine</th>
                              <th>Batch</th>
                              <th>Stock Given</th>
                              <th>Date</th>
                              <th>Expiry</th>
                            </tr>
                          </thead>
                          <tbody>
                            {d.items.map((it) => (
                              <tr key={it.id}>
                                <td><b>{it.medicine}</b></td>
                                <td>{it.batch}</td>
                                <td>{it.qty.toLocaleString("en-IN")}</td>
                                <td>{it.date}</td>
                                <td>{it.expiry}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
