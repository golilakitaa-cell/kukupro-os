import React, { useEffect, useState } from "react";

export default function SmartDailyLogAuto({ userId = "guest", onSaveLog, lang = "sw" }) {
  const flocksKey = `kukupro_flocks_${userId}`;
  const isEn = lang === "en";

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [flocks, setFlocks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(flocksKey) || "[]");
    } catch (_) {
      return [];
    }
  });

  const [showAddFlock, setShowAddFlock] = useState(false);
  const [batchName, setBatchName] = useState("");
  const [batchQty, setBatchQty] = useState("");

  const [selectedFlockId, setSelectedFlockId] = useState("");
  const [deaths, setDeaths] = useState(0);
  const [eggs, setEggs] = useState(0);
  const [feedKg, setFeedKg] = useState(0);
  const [salesTzs, setSalesTzs] = useState(0);
  const [expenseTzs, setExpenseTzs] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(flocksKey) || "[]");
      setFlocks(saved);
      setSelectedFlockId(saved[0]?.id || "");
    } catch (_) {
      setFlocks([]);
      setSelectedFlockId("");
    }
    setDeaths(0);
    setEggs(0);
    setFeedKg(0);
    setSalesTzs(0);
    setExpenseTzs(0);
  }, [flocksKey]);

  const saveFlocks = (next) => {
    setFlocks(next);
    try {
      localStorage.setItem(flocksKey, JSON.stringify(next));
    } catch (_) {}
  };

  const handleAddFlock = (e) => {
    e.preventDefault();
    const qty = Number(batchQty || 0);
    if (!batchName.trim() || qty <= 0) return;
    const newFlock = {
      id: `fl_${Date.now()}`,
      name: batchName.trim(),
      qty,
      createdAt: date,
    };
    const next = [...flocks, newFlock];
    saveFlocks(next);
    setSelectedFlockId(newFlock.id);
    setBatchName("");
    setBatchQty("");
    setShowAddFlock(false);
  };

  const totalBirds = flocks.reduce((s, f) => s + Number(f.qty || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const deathQty = Math.max(0, Number(deaths || 0));
    let mortality = null;

    if (deathQty > 0 && selectedFlockId) {
      const target = flocks.find((f) => f.id === selectedFlockId);
      const nextFlocks = flocks.map((f) =>
        f.id === selectedFlockId
          ? { ...f, qty: Math.max(0, Number(f.qty || 0) - deathQty) }
          : f
      );
      saveFlocks(nextFlocks);
      mortality = {
        batchName: target?.name || "Flock",
        qty: deathQty,
        ageAtDeath: date,
      };
    }

    const birdsAfter = flocks.reduce((s, f) => s + Number(f.qty || 0), 0) - (mortality ? 0 : 0);

    onSaveLog?.({
      id: `log_${userId}_${Date.now()}`,
      userId,
      date,
      totalBirdsAfter: Math.max(0, birdsAfter),
      eggs: Number(eggs || 0),
      feedKg: Number(feedKg || 0),
      salesTzs: Number(salesTzs || 0),
      expenseTzs: Number(expenseTzs || 0),
      mortality,
    });

    setDeaths(0);
    setEggs(0);
    setFeedKg(0);
    setSalesTzs(0);
    setExpenseTzs(0);
  };

  return (
    <form onSubmit={handleSubmit} style={s.card}>
      <div style={s.topRow}>
        <div>
          <h3 style={s.h3}>Smart Daily Log</h3>
          <div style={s.sub}>
            {isEn ? "Total birds" : "Jumla"}: <strong>{totalBirds}</strong>
          </div>
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={s.dateInput}
        />
      </div>

      <div style={s.rowBetween}>
        <strong style={s.label}>
          {isEn ? "Flock Batches" : "Makundi ya Banda"}
        </strong>
        <button
          type="button"
          onClick={() => setShowAddFlock((v) => !v)}
          style={s.linkBtn}
        >
          {isEn ? "+ Add Batch" : "+ Sajili Kundi"}
        </button>
      </div>

      {showAddFlock && (
        <div style={s.addBox}>
          <input
            placeholder={isEn ? "Batch name (e.g. Broiler)" : "Jina la kundi (mf. Kienyeji)"}
            value={batchName}
            onChange={(e) => setBatchName(e.target.value)}
            style={s.input}
          />
          <input
            type="number"
            min="1"
            placeholder={isEn ? "Quantity" : "Idadi ya kuku"}
            value={batchQty}
            onChange={(e) => setBatchQty(e.target.value)}
            style={s.input}
          />
          <button type="button" onClick={handleAddFlock} style={s.smallBtn}>
            {isEn ? "Save Batch" : "Hifadhi Kundi"}
          </button>
        </div>
      )}

      <div style={s.chips}>
        {flocks.length === 0 ? (
          <span style={s.muted}>
            {isEn ? "No batches yet." : "Hakuna kundi lililosajiliwa bado."}
          </span>
        ) : (
          flocks.map((f) => (
            <span key={f.id} style={s.chip}>
              {f.name}: {f.qty}
            </span>
          ))
        )}
      </div>

      <div style={s.grid2}>
        <select
          value={selectedFlockId}
          onChange={(e) => setSelectedFlockId(e.target.value)}
          style={s.input}
        >
          <option value="">{isEn ? "Select batch" : "Chagua kundi"}</option>
          {flocks.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name} ({f.qty})
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          value={deaths}
          onChange={(e) => setDeaths(e.target.value)}
          placeholder={isEn ? "Deaths" : "Vifo"}
          style={s.input}
        />
      </div>

      <div style={s.grid2}>
        <input
          type="number"
          min="0"
          value={eggs}
          onChange={(e) => setEggs(e.target.value)}
          placeholder={isEn ? "Eggs" : "Mayai"}
          style={s.input}
        />
        <input
          type="number"
          min="0"
          value={feedKg}
          onChange={(e) => setFeedKg(e.target.value)}
          placeholder={isEn ? "Feed (Kg)" : "Chakula (Kg)"}
          style={s.input}
        />
      </div>

      <div style={s.grid2}>
        <input
          type="number"
          min="0"
          value={salesTzs}
          onChange={(e) => setSalesTzs(e.target.value)}
          placeholder={isEn ? "Sales (TZS)" : "Mauzo (TZS)"}
          style={s.input}
        />
        <input
          type="number"
          min="0"
          value={expenseTzs}
          onChange={(e) => setExpenseTzs(e.target.value)}
          placeholder={isEn ? "Expenses (TZS)" : "Gharama (TZS)"}
          style={s.input}
        />
      </div>

      <button type="submit" style={s.btn}>
        {isEn ? "Save Smart Log" : "Hifadhi Smart Log"}
      </button>
    </form>
  );
}

const s = {
  card: { background: "#fff", borderRadius: 14, padding: 14, border: "1px solid #bbf7d0", display: "grid", gap: 10 },
  topRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 },
  h3: { margin: 0, color: "#14532d", fontSize: 16 },
  sub: { fontSize: 12, color: "#475569" },
  label: { fontSize: 13, color: "#14532d" },
  muted: { fontSize: 12, color: "#64748b" },
  rowBetween: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  linkBtn: { border: 0, background: "transparent", color: "#15803d", fontWeight: 700, cursor: "pointer", fontSize: 12 },
  addBox: { background: "#f0fdf4", padding: 10, borderRadius: 10, display: "grid", gap: 8 },
  chips: { display: "flex", flexWrap: "wrap", gap: 6 },
  chip: { background: "#dcfce7", color: "#14532d", padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600 },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 },
  input: { padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14 },
  dateInput: { padding: "8px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13 },
  btn: { padding: 11, borderRadius: 10, border: 0, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer" },
  smallBtn: { padding: "8px 10px", borderRadius: 8, border: 0, background: "#15803d", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 12 },
};
