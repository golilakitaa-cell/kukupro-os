import React, { useEffect, useMemo, useState } from "react";

function calcAgeLabel(entryDateStr, refDateStr) {
  const start = new Date(entryDateStr);
  const current = new Date(refDateStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(current.getTime())) return "—";
  const days = Math.max(0, Math.floor((current - start) / (1000 * 60 * 60 * 24)));
  if (days < 30) return `Siku ${days}`;
  const months = Math.floor(days / 30);
  const remDays = days % 30;
  return remDays ? `Miezi ${months}, Siku ${remDays}` : `Miezi ${months}`;
}

const DEFAULT_BATCHES = [
  { id: "b1", name: "Jogoo (Cock)", count: 10, registeredAt: "2026-06-29" },
  { id: "b2", name: "Tetea (Hen)", count: 100, registeredAt: "2026-05-01" },
  { id: "b3", name: "Kifaranga (0–1m)", count: 40, registeredAt: "2026-12-10" },
];

export default function SmartDailyLogAuto({
  farmName = "Banda Kuu — Kongwa",
  storageKey = "kukupro_smart_batches_v1",
  logsStorageKey = "kukupro_smart_logs_v1",
  initialBatches = DEFAULT_BATCHES,
  onSaveLog,
}) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const [batches, setBatches] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return initialBatches;
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(batches));
    } catch (_) {}
  }, [batches, storageKey]);

  const [deathBatchId, setDeathBatchId] = useState(batches[0]?.id || "");
  const [deathsToday, setDeathsToday] = useState(0);
  const [eggs, setEggs] = useState(0);
  const [feedKg, setFeedKg] = useState(0);
  const [salesTzs, setSalesTzs] = useState(0);
  const [expenseTzs, setExpenseTzs] = useState(0);

  const [showAddBatch, setShowAddBatch] = useState(false);
  const [newName, setNewName] = useState("Kifaranga Wapya");
  const [newCount, setNewCount] = useState(0);
  const [newRegDate, setNewRegDate] = useState(new Date().toISOString().slice(0, 10));

  const enrichedBatches = useMemo(
    () =>
      batches.map((b) => ({
        ...b,
        ageLabel: calcAgeLabel(b.registeredAt, date),
      })),
    [batches, date]
  );

  const totalBirds = useMemo(
    () => batches.reduce((sum, b) => sum + Number(b.count || 0), 0),
    [batches]
  );

  const selectedDeathBatch = batches.find((b) => b.id === deathBatchId) || batches[0];
  const selectedDeathAge = selectedDeathBatch
    ? calcAgeLabel(selectedDeathBatch.registeredAt, date)
    : "—";

  const handleAddBatch = (e) => {
    e.preventDefault();
    const qty = Number(newCount || 0);
    if (!newName.trim() || qty <= 0) return;

    const created = {
      id: `b_${Date.now()}`,
      name: newName.trim(),
      count: qty,
      registeredAt: newRegDate,
    };
    setBatches((prev) => [created, ...prev]);
    setDeathBatchId(created.id);
    setNewCount(0);
    setShowAddBatch(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const deadQty = Math.max(0, Number(deathsToday || 0));
    const targetId = selectedDeathBatch?.id;

    const updatedBatches = batches.map((b) => {
      if (b.id !== targetId || deadQty === 0) return b;
      return { ...b, count: Math.max(0, Number(b.count || 0) - deadQty) };
    });

    setBatches(updatedBatches);

    const payload = {
      id: `log_${Date.now()}`,
      farmName,
      date,
      totalBirdsAfter: updatedBatches.reduce((s, b) => s + Number(b.count || 0), 0),
      mortality:
        deadQty > 0
          ? {
              batchId: targetId,
              batchName: selectedDeathBatch?.name,
              qty: deadQty,
              ageAtDeath: selectedDeathAge,
            }
          : null,
      eggs: Number(eggs || 0),
      feedKg: Number(feedKg || 0),
      salesTzs: Number(salesTzs || 0),
      expenseTzs: Number(expenseTzs || 0),
      batchesSnapshot: updatedBatches.map((b) => ({
        ...b,
        ageLabel: calcAgeLabel(b.registeredAt, date),
      })),
    };

    try {
      const existingLogs = JSON.parse(localStorage.getItem(logsStorageKey) || "[]");
      localStorage.setItem(logsStorageKey, JSON.stringify([payload, ...existingLogs]));
    } catch (_) {}

    onSaveLog?.(payload);
    setDeathsToday(0);
    setEggs(0);
    setFeedKg(0);
    setSalesTzs(0);
    setExpenseTzs(0);
  };

  return (
    <form onSubmit={handleSave} style={styles.card}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>Smart Daily Log</h3>
          <div style={styles.sub}>
            {farmName} • Jumla: <strong>{totalBirds}</strong> kuku
          </div>
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={styles.dateInput}
        />
      </div>

      <div style={styles.section}>
        <div style={styles.rowBetween}>
          <span style={styles.label}>Makundi (Kiotomatiki)</span>
          <button
            type="button"
            onClick={() => setShowAddBatch((v) => !v)}
            style={styles.linkBtn}
          >
            {showAddBatch ? "Funga" : "+ Ongeza Usajili"}
          </button>
        </div>

        {showAddBatch && (
          <div style={styles.addBox}>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Aina / Kundi"
              style={styles.input}
            />
            <div style={styles.grid2}>
              <input
                type="number"
                min="1"
                value={newCount}
                onChange={(e) => setNewCount(e.target.value)}
                placeholder="Idadi"
                style={styles.input}
              />
              <input
                type="date"
                value={newRegDate}
                onChange={(e) => setNewRegDate(e.target.value)}
                style={styles.input}
              />
            </div>
            <button type="button" onClick={handleAddBatch} style={styles.btnSecondary}>
              Hifadhi Kundi Jipya
            </button>
          </div>
        )}

        <div style={styles.chips}>
          {enrichedBatches.map((b) => (
            <div key={b.id} style={styles.chip}>
              <strong>{b.name}</strong>: {b.count} • <span>{b.ageLabel}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.section}>
        <span style={styles.label}>Vifo Leo (Kama vipo)</span>
        <div style={styles.grid2}>
          <select
            value={selectedDeathBatch?.id || ""}
            onChange={(e) => setDeathBatchId(e.target.value)}
            style={styles.input}
          >
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.count})
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            max={selectedDeathBatch?.count ?? 0}
            value={deathsToday}
            onChange={(e) => setDeathsToday(e.target.value)}
            placeholder="Idadi waliokufa"
            style={styles.input}
          />
        </div>
        {Number(deathsToday) > 0 && (
          <div style={styles.ageBadge}>
            Umri wa waliokufa (kiotomatiki): <strong>{selectedDeathAge}</strong>
          </div>
        )}
      </div>

      <div style={styles.grid2}>
        <NumField label="Mayai Leo" value={eggs} onChange={setEggs} />
        <NumField label="Chakula (Kg)" value={feedKg} onChange={setFeedKg} />
        <NumField label="Mauzo (TZS)" value={salesTzs} onChange={setSalesTzs} />
        <NumField label="Gharama (TZS)" value={expenseTzs} onChange={setExpenseTzs} />
      </div>

      <button type="submit" style={styles.btnPrimary}>
        Hifadhi Smart Log
      </button>
    </form>
  );
}

function NumField({ label, value, onChange }) {
  return (
    <label style={styles.field}>
      <span style={styles.label}>{label}</span>
      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => onChange(Number(e.target.value || 0))}
        style={styles.input}
      />
    </label>
  );
}

const styles = {
  card: {
    background: "#fff",
    borderRadius: 14,
    padding: 14,
    border: "1px solid #e5e7eb",
    display: "grid",
    gap: 12,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  title: { margin: 0, fontSize: 17, color: "#14532d" },
  sub: { fontSize: 12, color: "#475569", marginTop: 2 },
  dateInput: {
    padding: "6px 8px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    fontSize: 13,
  },
  section: { display: "grid", gap: 6 },
  rowBetween: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  linkBtn: {
    background: "none",
    border: 0,
    color: "#166534",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 12,
  },
  addBox: {
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    borderRadius: 10,
    padding: 10,
    display: "grid",
    gap: 8,
  },
  chips: { display: "flex", flexWrap: "wrap", gap: 6 },
  chip: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 999,
    padding: "5px 10px",
    fontSize: 12,
  },
  grid2: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 },
  field: { display: "grid", gap: 4 },
  label: { fontSize: 12, fontWeight: 600, color: "#334155" },
  input: {
    padding: "9px 10px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    fontSize: 14,
    width: "100%",
    boxSizing: "border-box",
  },
  ageBadge: {
    fontSize: 12,
    color: "#991b1b",
    background: "#fef2f2",
    padding: "6px 10px",
    borderRadius: 8,
  },
  btnSecondary: {
    padding: 9,
    borderRadius: 8,
    border: 0,
    background: "#15803d",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
  },
  btnPrimary: {
    padding: 11,
    borderRadius: 10,
    border: 0,
    background: "#166534",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
};
