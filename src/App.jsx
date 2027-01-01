import React, { useEffect, useState } from "react";

const T = {
  sw: {
    title: "Smart Daily Log",
    total: "Jumla ya kuku",
    batches: "Makundi ya Banda",
    addBatch: "+ Sajili Kundi",
    batchNamePh: "Jina la kundi (mf. Kienyeji, Broiler)",
    batchQtyPh: "Idadi ya kuku",
    saveBatch: "Hifadhi Kundi",
    noBatches: "Hakuna kundi lililosajiliwa bado. Bonyeza + Sajili Kundi.",
    selectBatch: "Chagua kundi",
    deathBatchLabel: "Kundi lenye Vifo",
    deathsLabel: "Vifo Leo (Idadi)",
    eggsLabel: "Mayai Leo",
    feedLabel: "Chakula (Kg)",
    salesLabel: "Mauzo (TZS)",
    expenseLabel: "Gharama (TZS)",
    saveBtn: "Hifadhi Smart Log",
    savedMsg: "Rekodi imehifadhiwa!",
  },
  en: {
    title: "Smart Daily Log",
    total: "Total birds",
    batches: "Flock Batches",
    addBatch: "+ Add Batch",
    batchNamePh: "Batch name (e.g. Layers, Broiler)",
    batchQtyPh: "Number of birds",
    saveBatch: "Save Batch",
    noBatches: "No batch registered yet. Tap + Add Batch.",
    selectBatch: "Select batch",
    deathBatchLabel: "Batch with Deaths",
    deathsLabel: "Deaths Today (Count)",
    eggsLabel: "Eggs Today",
    feedLabel: "Feed Used (Kg)",
    salesLabel: "Sales (TZS)",
    expenseLabel: "Expenses (TZS)",
    saveBtn: "Save Smart Log",
    savedMsg: "Record saved!",
  },
};

export default function SmartDailyLogAuto({
  userId = "guest",
  onSaveLog,
  lang = "sw",
}) {
  const t = T[lang] || T.sw;
  const flocksKey = `kukupro_flocks_${userId}`;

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
  const [deaths, setDeaths] = useState("");
  const [eggs, setEggs] = useState("");
  const [feedKg, setFeedKg] = useState("");
  const [salesTzs, setSalesTzs] = useState("");
  const [expenseTzs, setExpenseTzs] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(flocksKey) || "[]");
      setFlocks(saved);
      setSelectedFlockId(saved[0]?.id || "");
    } catch (_) {
      setFlocks([]);
      setSelectedFlockId("");
    }
    setDeaths("");
    setEggs("");
    setFeedKg("");
    setSalesTzs("");
    setExpenseTzs("");
    setNotice("");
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
    let nextFlocks = flocks;
    let mortality = null;

    if (deathQty > 0 && selectedFlockId) {
      const target = flocks.find((f) => f.id === selectedFlockId);
      nextFlocks = flocks.map((f) =>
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

    const birdsAfter = nextFlocks.reduce((s, f) => s + Number(f.qty || 0), 0);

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

    setDeaths("");
    setEggs("");
    setFeedKg("");
    setSalesTzs("");
    setExpenseTzs("");
    setNotice(t.savedMsg);
    setTimeout(() => setNotice(""), 2000);
  };

  return (
    <form onSubmit={handleSubmit} style={s.card}>
      <div style={s.topRow}>
        <div>
          <h3 style={s.h3}>{t.title}</h3>
          <div style={s.sub}>
            {t.total}: <strong>{totalBirds}</strong>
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
        <strong style={s.label}>{t.batches}</strong>
        <button
          type="button"
          onClick={() => setShowAddFlock((v) => !v)}
          style={s.linkBtn}
        >
          {t.addBatch}
        </button>
      </div>

      {showAddFlock && (
        <div style={s.addBox}>
          <input
            placeholder={t.batchNamePh}
            value={batchName}
            onChange={(e) => setBatchName(e.target.value)}
            style={s.input}
          />
          <input
            type="number"
            min="1"
            placeholder={t.batchQtyPh}
            value={batchQty}
            onChange={(e) => setBatchQty(e.target.value)}
            style={s.input}
          />
          <button type="button" onClick={handleAddFlock} style={s.smallBtn}>
            {t.saveBatch}
          </button>
        </div>
      )}

      <div style={s.chips}>
        {flocks.length === 0 ? (
          <span style={s.muted}>{t.noBatches}</span>
        ) : (
          flocks.map((f) => (
            <span key={f.id} style={s.chip}>
              {f.name}: {f.qty}
            </span>
          ))
        )}
      </div>

      <div style={s.grid2}>
        <div style={s.field}>
          <label style={s.fieldLabel}>{t.deathBatchLabel}</label>
          <select
            value={selectedFlockId}
            onChange={(e) => setSelectedFlockId(e.target.value)}
            style={s.input}
          >
            <option value="">{t.selectBatch}</option>
            {flocks.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.qty})
              </option>
            ))}
          </select>
        </div>

        <div style={s.field}>
          <label style={s.fieldLabel}>{t.deathsLabel}</label>
          <input
            type="number"
            min="0"
            value={deaths}
            onChange={(e) => setDeaths(e.target.value)}
            placeholder="0"
            style={s.input}
          />
        </div>
      </div>

      <div style={s.grid2}>
        <div style={s.field}>
          <label style={s.fieldLabel}>{t.eggsLabel}</label>
          <input
            type="number"
            min="0"
            value={eggs}
            onChange={(e) => setEggs(e.target.value)}
            placeholder="0"
            style={s.input}
          />
        </div>

        <div style={s.field}>
          <label style={s.fieldLabel}>{t.feedLabel}</label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={feedKg}
            onChange={(e) => setFeedKg(e.target.value)}
            placeholder="0"
            style={s.input}
          />
        </div>
      </div>

      <div style={s.grid2}>
        <div style={s.field}>
          <label style={s.fieldLabel}>{t.salesLabel}</label>
          <input
            type="number"
            min="0"
            value={salesTzs}
            onChange={(e) => setSalesTzs(e.target.value)}
            placeholder="0"
            style={s.input}
          />
        </div>

        <div style={s.field}>
          <label style={s.fieldLabel}>{t.expenseLabel}</label>
          <input
            type="number"
            min="0"
            value={expenseTzs}
            onChange={(e) => setExpenseTzs(e.target.value)}
            placeholder="0"
            style={s.input}
          />
        </div>
      </div>

      {notice && <div style={s.notice}>{notice}</div>}

      <button type="submit" style={s.btn}>
        {t.saveBtn}
      </button>
    </form>
  );
}

const s = {
  card: {
    width: "100%",
    boxSizing: "border-box",
    background: "#fff",
    borderRadius: 14,
    padding: 14,
    border: "1px solid #bbf7d0",
    display: "grid",
    gap: 12,
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  h3: { margin: 0, color: "#14532d", fontSize: 16 },
  sub: { fontSize: 12, color: "#475569" },
  label: { fontSize: 13, color: "#14532d" },
  muted: { fontSize: 12, color: "#64748b" },
  rowBetween: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  linkBtn: {
    border: 0,
    background: "transparent",
    color: "#15803d",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 12,
  },
  addBox: {
    background: "#f0fdf4",
    padding: 10,
    borderRadius: 10,
    display: "grid",
    gap: 8,
  },
  chips: { display: "flex", flexWrap: "wrap", gap: 6 },
  chip: {
    background: "#dcfce7",
    color: "#14532d",
    padding: "5px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
  },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  field: { display: "grid", gap: 4, minWidth: 0 },
  fieldLabel: { fontSize: 12, fontWeight: 600, color: "#334155" },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    fontSize: 14,
    background: "#fff",
  },
  dateInput: {
    padding: "8px 10px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    fontSize: 13,
    background: "#fff",
  },
  notice: {
    background: "#dcfce7",
    color: "#166534",
    padding: "8px 10px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 700,
  },
  btn: {
    width: "100%",
    padding: 12,
    borderRadius: 10,
    border: 0,
    background: "#166534",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  smallBtn: {
    padding: "8px 10px",
    borderRadius: 8,
    border: 0,
    background: "#15803d",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: 12,
  },
};
