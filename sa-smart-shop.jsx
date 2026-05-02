/**
 * SA Smart Shop — Grocery Price Comparison Prototype
 * Target market: South Africa | Currency: ZAR (R)
 * Stores: Checkers, Pick n Pay, Woolworths, Shoprite, Takealot
 *
 * Three views:
 *   1. Compare     — price table, cheapest cell highlighted
 *   2. Smart Basket — cheapest-per-item grouped by store
 *   3. By Store    — ranked horizontal bar chart of total basket cost
 */

import React, { useState, useMemo } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

const STORES = ["Shoprite", "Checkers", "Pick n Pay", "Woolworths", "Takealot"];

const STORE_META = {
  Shoprite:    { color: "#e31837", bg: "#fff5f7", abbr: "SHO" },
  Checkers:    { color: "#007ac1", bg: "#f0f8ff", abbr: "CHK" },
  "Pick n Pay": { color: "#ee2e24", bg: "#fff5f5", abbr: "PNP" },
  Woolworths:  { color: "#1a1a1a", bg: "#f5f5f5", abbr: "WOW" },
  Takealot:    { color: "#0077c8", bg: "#f0f6ff", abbr: "TAK" },
};

// ─── Mock price data (ZAR) — 20 common SA grocery items ──────────────────────
// null = item not stocked at that retailer

const ALL_ITEMS = [
  // ── Basics ─────────────────────────────────────────────────────────────────
  {
    id: 1, name: "Full Cream Milk 2L", category: "Basics",
    prices: { Shoprite: 23.99, Checkers: 24.99, "Pick n Pay": 25.49, Woolworths: 29.99, Takealot: null },
  },
  {
    id: 2, name: "White Bread Loaf 700g", category: "Basics",
    prices: { Shoprite: 16.99, Checkers: 17.99, "Pick n Pay": 17.49, Woolworths: 24.99, Takealot: null },
  },
  {
    id: 3, name: "Free Range Eggs 6pk", category: "Basics",
    prices: { Shoprite: 29.99, Checkers: 32.99, "Pick n Pay": 31.99, Woolworths: 42.99, Takealot: 34.99 },
  },
  {
    id: 4, name: "Salted Butter 500g", category: "Basics",
    prices: { Shoprite: 64.99, Checkers: 67.99, "Pick n Pay": 66.99, Woolworths: 84.99, Takealot: 69.99 },
  },
  {
    id: 5, name: "Chicken Braai Pack 1kg", category: "Basics",
    prices: { Shoprite: 59.99, Checkers: 62.99, "Pick n Pay": 64.99, Woolworths: 89.99, Takealot: null },
  },
  {
    id: 6, name: "Cheddar Cheese 400g", category: "Basics",
    prices: { Shoprite: 54.99, Checkers: 57.99, "Pick n Pay": 59.99, Woolworths: 79.99, Takealot: 62.99 },
  },

  // ── Fresh Produce ───────────────────────────────────────────────────────────
  {
    id: 7, name: "Bananas 1kg", category: "Fresh Produce",
    prices: { Shoprite: 14.99, Checkers: 15.99, "Pick n Pay": 15.49, Woolworths: 22.99, Takealot: null },
  },
  {
    id: 8, name: "Tomatoes 500g", category: "Fresh Produce",
    prices: { Shoprite: 12.99, Checkers: 13.99, "Pick n Pay": 13.49, Woolworths: 19.99, Takealot: null },
  },
  {
    id: 9, name: "Potatoes 2kg", category: "Fresh Produce",
    prices: { Shoprite: 22.99, Checkers: 24.99, "Pick n Pay": 23.99, Woolworths: 34.99, Takealot: null },
  },
  {
    id: 10, name: "Apples 1kg", category: "Fresh Produce",
    prices: { Shoprite: 19.99, Checkers: 21.99, "Pick n Pay": 21.49, Woolworths: 32.99, Takealot: null },
  },
  {
    id: 11, name: "Carrots 500g", category: "Fresh Produce",
    prices: { Shoprite: 8.99, Checkers: 9.99, "Pick n Pay": 9.49, Woolworths: 16.99, Takealot: null },
  },
  {
    id: 12, name: "Onions 1kg", category: "Fresh Produce",
    prices: { Shoprite: 11.99, Checkers: 12.99, "Pick n Pay": 12.49, Woolworths: 19.99, Takealot: null },
  },

  // ── Pantry ──────────────────────────────────────────────────────────────────
  {
    id: 13, name: "Long Grain White Rice 2kg", category: "Pantry",
    prices: { Shoprite: 37.99, Checkers: 39.99, "Pick n Pay": 38.99, Woolworths: 54.99, Takealot: 41.99 },
  },
  {
    id: 14, name: "Sunflower Oil 2L", category: "Pantry",
    prices: { Shoprite: 49.99, Checkers: 52.99, "Pick n Pay": 51.99, Woolworths: 69.99, Takealot: 54.99 },
  },
  {
    id: 15, name: "Maize Meal 5kg", category: "Pantry",
    prices: { Shoprite: 69.99, Checkers: 72.99, "Pick n Pay": 71.99, Woolworths: null, Takealot: 74.99 },
  },
  {
    id: 16, name: "Tomato Sauce 750ml", category: "Pantry",
    prices: { Shoprite: 28.99, Checkers: 29.99, "Pick n Pay": 29.49, Woolworths: 39.99, Takealot: 31.99 },
  },
  {
    id: 17, name: "Peanut Butter 400g", category: "Pantry",
    prices: { Shoprite: 34.99, Checkers: 36.99, "Pick n Pay": 36.49, Woolworths: 49.99, Takealot: 38.99 },
  },
  {
    id: 18, name: "Rooibos Tea 80 Bags", category: "Pantry",
    prices: { Shoprite: 42.99, Checkers: 44.99, "Pick n Pay": 43.99, Woolworths: 59.99, Takealot: 46.99 },
  },
  {
    id: 19, name: "Instant Coffee 100g", category: "Pantry",
    prices: { Shoprite: 54.99, Checkers: 57.99, "Pick n Pay": 56.99, Woolworths: 79.99, Takealot: 59.99 },
  },
  {
    id: 20, name: "Sugar 2kg", category: "Pantry",
    prices: { Shoprite: 34.99, Checkers: 36.99, "Pick n Pay": 35.99, Woolworths: 49.99, Takealot: 38.99 },
  },
];

const QUICK_LISTS = {
  Basics:         [1, 2, 3, 4, 5, 6],
  "Fresh Produce": [7, 8, 9, 10, 11, 12],
  Pantry:         [13, 14, 15, 16, 17, 18, 19, 20],
};

const fmt = (n) => (n == null ? "—" : `R${n.toFixed(2)}`);

// ─── Styles ───────────────────────────────────────────────────────────────────

const S = {
  app: {
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    maxWidth: 430,
    margin: "0 auto",
    minHeight: "100vh",
    background: "#f7f8fa",
    display: "flex",
    flexDirection: "column",
    position: "relative",
  },
  header: {
    background: "linear-gradient(135deg, #1a73e8 0%, #0d47a1 100%)",
    color: "#fff",
    padding: "16px 20px 12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 700,
    margin: 0,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 12,
    opacity: 0.85,
    marginTop: 2,
  },
  section: {
    padding: "12px 16px 0",
  },
  label: {
    fontSize: 11,
    fontWeight: 600,
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  // Shopping list input
  inputRow: {
    display: "flex",
    gap: 8,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    padding: "10px 14px",
    borderRadius: 10,
    border: "1.5px solid #d0d5dd",
    fontSize: 14,
    outline: "none",
    background: "#fff",
  },
  addBtn: {
    padding: "10px 16px",
    borderRadius: 10,
    background: "#1a73e8",
    color: "#fff",
    border: "none",
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
  },
  quickChip: (active) => ({
    padding: "6px 14px",
    borderRadius: 20,
    border: `1.5px solid ${active ? "#1a73e8" : "#d0d5dd"}`,
    background: active ? "#e8f0fe" : "#fff",
    color: active ? "#1a73e8" : "#555",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
  }),
  chipRow: {
    display: "flex",
    gap: 6,
    flexWrap: "wrap",
    marginBottom: 4,
  },
  // Selected items list
  tagRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  tag: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: "4px 10px",
    borderRadius: 14,
    background: "#e8f0fe",
    color: "#1a73e8",
    fontSize: 12,
    fontWeight: 500,
  },
  tagX: {
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 14,
    lineHeight: 1,
    color: "#1a73e8",
    marginLeft: 2,
  },
  clearAll: {
    fontSize: 12,
    color: "#e53935",
    cursor: "pointer",
    fontWeight: 600,
    background: "none",
    border: "none",
    padding: 0,
    marginLeft: "auto",
    alignSelf: "center",
  },
  emptyState: {
    textAlign: "center",
    color: "#aaa",
    padding: "40px 20px",
    fontSize: 14,
  },
  // Tabs
  tabBar: {
    display: "flex",
    background: "#fff",
    borderBottom: "1.5px solid #e0e0e0",
    marginBottom: 0,
  },
  tab: (active) => ({
    flex: 1,
    padding: "12px 0",
    textAlign: "center",
    fontSize: 12,
    fontWeight: active ? 700 : 500,
    color: active ? "#1a73e8" : "#777",
    borderBottom: active ? "2.5px solid #1a73e8" : "2.5px solid transparent",
    cursor: "pointer",
    background: "none",
    border: "none",
    borderBottom: active ? "2.5px solid #1a73e8" : "2.5px solid transparent",
    transition: "color 0.15s",
  }),
  // Content area
  content: {
    flex: 1,
    overflowY: "auto",
    padding: "12px 16px 80px",
  },
  // Compare table
  tableWrap: {
    overflowX: "auto",
    borderRadius: 12,
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
    background: "#fff",
    marginBottom: 16,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 12,
  },
  th: (store) => ({
    padding: "10px 8px",
    textAlign: "center",
    fontWeight: 700,
    fontSize: 11,
    color: store ? STORE_META[store].color : "#333",
    background: store ? STORE_META[store].bg : "#f7f8fa",
    whiteSpace: "nowrap",
    position: "sticky",
    top: 0,
  }),
  tdItem: {
    padding: "9px 10px",
    fontWeight: 500,
    color: "#222",
    borderTop: "1px solid #f0f0f0",
    minWidth: 120,
    fontSize: 12,
  },
  tdPrice: (isCheapest) => ({
    padding: "9px 8px",
    textAlign: "center",
    color: isCheapest ? "#1b7e44" : "#444",
    fontWeight: isCheapest ? 700 : 400,
    background: isCheapest ? "#e8f5e9" : "transparent",
    borderTop: "1px solid #f0f0f0",
    fontSize: 12,
    whiteSpace: "nowrap",
  }),
  // Category header in compare
  categoryRow: {
    background: "#f0f4ff",
    padding: "6px 10px",
    fontSize: 11,
    fontWeight: 700,
    color: "#1a73e8",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  // Smart basket card
  storeCard: (color) => ({
    background: "#fff",
    borderRadius: 14,
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
    marginBottom: 14,
    overflow: "hidden",
    borderLeft: `4px solid ${color}`,
  }),
  storeCardHeader: (bg, color) => ({
    background: bg,
    padding: "10px 14px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  }),
  storeCardName: (color) => ({
    fontWeight: 700,
    fontSize: 15,
    color,
  }),
  storeCardTotal: {
    fontWeight: 700,
    fontSize: 15,
    color: "#222",
  },
  storeCardItems: {
    padding: "8px 14px 12px",
  },
  basketRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "5px 0",
    borderBottom: "1px solid #f5f5f5",
    fontSize: 13,
  },
  basketItem: { color: "#333" },
  basketPrice: { color: "#1b7e44", fontWeight: 600 },
  savingsBadge: (saving) => ({
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: 12,
    background: saving > 0 ? "#e8f5e9" : "#fff3e0",
    color: saving > 0 ? "#1b7e44" : "#e65100",
    fontSize: 11,
    fontWeight: 700,
    marginTop: 4,
  }),
  // By store bar chart
  barCard: {
    background: "#fff",
    borderRadius: 14,
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
    padding: "12px 16px",
    marginBottom: 14,
  },
  barRow: {
    marginBottom: 14,
  },
  barMeta: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 5,
    alignItems: "center",
  },
  barStoreName: (color) => ({
    fontWeight: 700,
    fontSize: 13,
    color,
  }),
  barTotal: {
    fontWeight: 700,
    fontSize: 14,
    color: "#222",
  },
  barTrack: {
    height: 12,
    background: "#eee",
    borderRadius: 6,
    overflow: "hidden",
  },
  barFill: (pct, color) => ({
    height: "100%",
    width: `${pct}%`,
    background: color,
    borderRadius: 6,
    transition: "width 0.4s ease",
  }),
  rankBadge: (rank) => ({
    display: "inline-block",
    padding: "2px 8px",
    borderRadius: 10,
    background: rank === 1 ? "#fff8e1" : "#f5f5f5",
    color: rank === 1 ? "#f57f17" : "#777",
    fontSize: 11,
    fontWeight: 700,
    marginRight: 6,
    border: rank === 1 ? "1px solid #ffd54f" : "1px solid #e0e0e0",
  }),
  // Summary banner
  summaryBanner: {
    background: "linear-gradient(90deg, #1a73e8 0%, #0d47a1 100%)",
    color: "#fff",
    borderRadius: 12,
    padding: "12px 16px",
    marginBottom: 14,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: { fontSize: 12, opacity: 0.85 },
  summaryValue: { fontSize: 18, fontWeight: 700 },
};

// ─── Helper: compute cheapest store for each item ─────────────────────────────

function getCheapestPerItem(selectedItems) {
  return selectedItems.map((item) => {
    let best = null;
    let bestStore = null;
    for (const store of STORES) {
      const p = item.prices[store];
      if (p != null && (best == null || p < best)) {
        best = p;
        bestStore = store;
      }
    }
    return { ...item, cheapestStore: bestStore, cheapestPrice: best };
  });
}

// Returns { [store]: [{ item, price }] } for smart basket
function buildSmartBasket(selectedItems) {
  const enriched = getCheapestPerItem(selectedItems);
  const basket = {};
  for (const store of STORES) basket[store] = [];
  for (const e of enriched) {
    if (e.cheapestStore) basket[e.cheapestStore].push(e);
  }
  return basket;
}

// Returns { [store]: total } sorted cheapest first
function getStoreTotals(selectedItems) {
  const totals = {};
  for (const store of STORES) {
    let t = 0;
    let allAvail = true;
    for (const item of selectedItems) {
      const p = item.prices[store];
      if (p == null) { allAvail = false; continue; }
      t += p;
    }
    totals[store] = { total: t, partial: !allAvail };
  }
  return Object.entries(totals)
    .filter(([, v]) => v.total > 0)
    .sort((a, b) => a[1].total - b[1].total);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function CompareView({ selectedItems }) {
  const enriched = useMemo(() => getCheapestPerItem(selectedItems), [selectedItems]);
  const categories = useMemo(
    () => [...new Set(selectedItems.map((i) => i.category))],
    [selectedItems]
  );

  if (!selectedItems.length) return <EmptyState />;

  return (
    <div style={S.tableWrap}>
      <table style={S.table}>
        <thead>
          <tr>
            <th style={S.th(null)}>Item</th>
            {STORES.map((s) => (
              <th key={s} style={S.th(s)}>
                {STORE_META[s].abbr}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {categories.map((cat) => {
            const catItems = enriched.filter((i) => i.category === cat);
            return (
              <React.Fragment key={cat}>
                <tr>
                  <td colSpan={STORES.length + 1} style={S.categoryRow}>
                    {cat}
                  </td>
                </tr>
                {catItems.map((item) => (
                  <tr key={item.id}>
                    <td style={S.tdItem}>{item.name}</td>
                    {STORES.map((store) => {
                      const price = item.prices[store];
                      const isCheapest = price != null && store === item.cheapestStore;
                      return (
                        <td key={store} style={S.tdPrice(isCheapest)}>
                          {isCheapest && "★ "}
                          {fmt(price)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SmartBasketView({ selectedItems }) {
  const basket = useMemo(() => buildSmartBasket(selectedItems), [selectedItems]);
  const totalSmart = useMemo(
    () => Object.values(basket).flat().reduce((s, e) => s + e.cheapestPrice, 0),
    [basket]
  );
  const worstTotal = useMemo(() => {
    const totals = getStoreTotals(selectedItems);
    return totals.length ? totals[totals.length - 1][1].total : 0;
  }, [selectedItems]);
  const saving = worstTotal - totalSmart;

  if (!selectedItems.length) return <EmptyState />;

  return (
    <>
      <div style={S.summaryBanner}>
        <div>
          <div style={S.summaryLabel}>Smart Basket Total</div>
          <div style={S.summaryValue}>R{totalSmart.toFixed(2)}</div>
        </div>
        {saving > 0 && (
          <div style={{ textAlign: "right" }}>
            <div style={S.summaryLabel}>vs. priciest store</div>
            <div style={{ ...S.summaryValue, color: "#a5d6a7" }}>
              Save R{saving.toFixed(2)}
            </div>
          </div>
        )}
      </div>

      {STORES.filter((s) => basket[s].length > 0).map((store) => {
        const items = basket[store];
        const storeTotal = items.reduce((s, e) => s + e.cheapestPrice, 0);
        const { color, bg } = STORE_META[store];
        return (
          <div key={store} style={S.storeCard(color)}>
            <div style={S.storeCardHeader(bg, color)}>
              <span style={S.storeCardName(color)}>{store}</span>
              <span style={S.storeCardTotal}>R{storeTotal.toFixed(2)}</span>
            </div>
            <div style={S.storeCardItems}>
              {items.map((e) => (
                <div key={e.id} style={S.basketRow}>
                  <span style={S.basketItem}>{e.name}</span>
                  <span style={S.basketPrice}>{fmt(e.cheapestPrice)}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}

function ByStoreView({ selectedItems }) {
  const sorted = useMemo(() => getStoreTotals(selectedItems), [selectedItems]);
  if (!selectedItems.length) return <EmptyState />;

  const max = sorted.length ? sorted[sorted.length - 1][1].total : 1;

  return (
    <div style={S.barCard}>
      <div style={{ ...S.label, marginBottom: 14 }}>Total basket cost — all items</div>
      {sorted.map(([store, { total, partial }], idx) => {
        const { color } = STORE_META[store];
        const pct = Math.round((total / max) * 100);
        return (
          <div key={store} style={S.barRow}>
            <div style={S.barMeta}>
              <div style={{ display: "flex", alignItems: "center" }}>
                <span style={S.rankBadge(idx + 1)}>#{idx + 1}</span>
                <span style={S.barStoreName(color)}>{store}</span>
                {partial && (
                  <span style={{ fontSize: 10, color: "#999", marginLeft: 6 }}>
                    (some items unavailable)
                  </span>
                )}
              </div>
              <span style={S.barTotal}>R{total.toFixed(2)}</span>
            </div>
            <div style={S.barTrack}>
              <div style={S.barFill(pct, color)} />
            </div>
          </div>
        );
      })}
      {sorted.length >= 2 && (
        <div style={{ marginTop: 16, padding: "10px 0 0", borderTop: "1px solid #f0f0f0" }}>
          <div style={{ fontSize: 12, color: "#555" }}>
            <strong style={{ color: "#1b7e44" }}>
              Cheapest: {sorted[0][0]}
            </strong>{" "}
            saves you{" "}
            <strong>
              R{(sorted[sorted.length - 1][1].total - sorted[0][1].total).toFixed(2)}
            </strong>{" "}
            vs.{" "}
            <strong style={{ color: "#e53935" }}>
              {sorted[sorted.length - 1][0]}
            </strong>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div style={S.emptyState}>
      <div style={{ fontSize: 36, marginBottom: 10 }}>🛒</div>
      <div style={{ fontWeight: 600, marginBottom: 6 }}>No items selected</div>
      <div>Add items from your list or pick a quick list above</div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function SASmartShop() {
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [inputValue, setInputValue]   = useState("");
  const [activeTab, setActiveTab]     = useState("compare");
  const [activeQuick, setActiveQuick] = useState(null);

  const selectedItems = useMemo(
    () => ALL_ITEMS.filter((i) => selectedIds.has(i.id)),
    [selectedIds]
  );

  // Suggestions filtered by input
  const suggestions = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return [];
    return ALL_ITEMS.filter(
      (i) => !selectedIds.has(i.id) && i.name.toLowerCase().includes(q)
    );
  }, [inputValue, selectedIds]);

  function toggleItem(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function loadQuickList(name) {
    if (activeQuick === name) {
      setSelectedIds(new Set());
      setActiveQuick(null);
    } else {
      setSelectedIds(new Set(QUICK_LISTS[name]));
      setActiveQuick(name);
    }
  }

  function addSuggestion(item) {
    setSelectedIds((prev) => new Set([...prev, item.id]));
    setInputValue("");
  }

  const TABS = [
    { id: "compare",      label: "Compare" },
    { id: "smartbasket",  label: "Smart Basket" },
    { id: "bystore",      label: "By Store" },
  ];

  return (
    <div style={S.app}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.headerTitle}>SA Smart Shop</div>
        <div style={S.headerSub}>Compare grocery prices across major SA retailers</div>
      </div>

      {/* List Builder */}
      <div style={S.section}>
        <div style={S.label}>Your Shopping List</div>

        {/* Quick list chips */}
        <div style={S.chipRow}>
          {Object.keys(QUICK_LISTS).map((ql) => (
            <button
              key={ql}
              style={S.quickChip(activeQuick === ql)}
              onClick={() => loadQuickList(ql)}
            >
              {ql}
            </button>
          ))}
          {selectedIds.size > 0 && (
            <button
              style={{ ...S.quickChip(false), color: "#e53935", borderColor: "#e53935" }}
              onClick={() => { setSelectedIds(new Set()); setActiveQuick(null); }}
            >
              Clear all
            </button>
          )}
        </div>

        {/* Search input */}
        <div style={{ position: "relative" }}>
          <div style={S.inputRow}>
            <input
              style={S.input}
              placeholder="Search for an item…"
              value={inputValue}
              onChange={(e) => { setInputValue(e.target.value); setActiveQuick(null); }}
            />
          </div>
          {/* Autocomplete dropdown */}
          {suggestions.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "#fff",
                border: "1.5px solid #d0d5dd",
                borderRadius: 10,
                zIndex: 100,
                boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                marginTop: 2,
              }}
            >
              {suggestions.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: "10px 14px",
                    cursor: "pointer",
                    fontSize: 13,
                    borderBottom: "1px solid #f5f5f5",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                  onClick={() => addSuggestion(item)}
                >
                  <span>{item.name}</span>
                  <span style={{ color: "#999", fontSize: 11 }}>{item.category}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected item tags */}
        {selectedItems.length > 0 && (
          <div style={S.tagRow}>
            {selectedItems.map((item) => (
              <div key={item.id} style={S.tag}>
                {item.name.split(" ").slice(0, 2).join(" ")}
                <span style={S.tagX} onClick={() => toggleItem(item.id)}>
                  ×
                </span>
              </div>
            ))}
          </div>
        )}

        <div style={{ height: 4 }} />
      </div>

      {/* Tab bar */}
      <div style={S.tabBar}>
        {TABS.map((t) => (
          <button
            key={t.id}
            style={S.tab(activeTab === t.id)}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
            {activeTab === t.id && selectedItems.length > 0 && (
              <span
                style={{
                  marginLeft: 4,
                  background: "#1a73e8",
                  color: "#fff",
                  borderRadius: 10,
                  padding: "1px 6px",
                  fontSize: 10,
                }}
              >
                {selectedItems.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={S.content}>
        {activeTab === "compare"     && <CompareView     selectedItems={selectedItems} />}
        {activeTab === "smartbasket" && <SmartBasketView selectedItems={selectedItems} />}
        {activeTab === "bystore"     && <ByStoreView     selectedItems={selectedItems} />}
      </div>

      {/* Disclaimer */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "100%",
          maxWidth: 430,
          background: "#fff",
          borderTop: "1px solid #eee",
          padding: "8px 16px",
          fontSize: 10,
          color: "#aaa",
          textAlign: "center",
        }}
      >
        Prices are illustrative mock data. Last updated: May 2026. Not affiliated with any retailer.
      </div>
    </div>
  );
}
