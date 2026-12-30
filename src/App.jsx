import React, { useEffect, useMemo, useState } from "react";
import SmartDailyLogAuto from "./components/SmartDailyLogAuto.jsx";

const USERS_KEY = "kukupro_users_v2";
const SESSION_KEY = "kukupro_session_v2";
const LOGS_KEY = "kukupro_smart_logs_v1";
const VACCINES_KEY = "kukupro_vaccines_v2";
const FEED_KEY = "kukupro_feed_v2";
const ADMIN_PIN_KEY = "kukupro_admin_pin_v1";

const DEFAULT_VACCINES = [
  { id: "v1", title: "Newcastle (La Sota) — Banda Kuu", dueDate: "2026-01-15", done: false },
  { id: "v2", title: "Gumboro Booster — Kifaranga", dueDate: "2026-01-20", done: false },
];

const DEFAULT_FEED = [
  { id: "f1", name: "Starter Mash", stockKg: 150, reorderKg: 50 },
  { id: "f2", name: "Layers Mash", stockKg: 320, reorderKg: 100 },
];

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

export default function App() {
  const [users, setUsers] = useState(() => loadJson(USERS_KEY, []));
  const [sessionUserId, setSessionUserId] = useState(() => loadJson(SESSION_KEY, null));

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) || null,
    [users, sessionUserId]
  );

  // Auth screen state: "login" | "signup"
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");

  // Login fields
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup fields
  const [fullName, setFullName] = useState("");
  const [farmName, setFarmName] = useState("Banda Kuu — Kongwa");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState("Mwezi (10,000 TZS)");
  const [txRef, setTxRef] = useState("");

  // App tabs
  const [tab, setTab] = useState("log");

  // PWA install
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  // Farm data
  const [logs, setLogs] = useState(() => loadJson(LOGS_KEY, []));
  const [vaccines, setVaccines] = useState(() => loadJson(VACCINES_KEY, DEFAULT_VACCINES));
  const [feedItems, setFeedItems] = useState(() => loadJson(FEED_KEY, DEFAULT_FEED));

  // New vaccine & feed forms
  const [vaxTitle, setVaxTitle] = useState("");
  const [vaxDate, setVaxDate] = useState(new Date().toISOString().slice(0, 10));
  const [feedName, setFeedName] = useState("");
  const [feedKg, setFeedKg] = useState(0);

  // Admin modal/tab state
  const [adminPin, setAdminPin] = useState(() => loadJson(ADMIN_PIN_KEY, "0719181355"));
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState("");
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const triggerInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleSignup = (e) => {
    e.preventDefault();
    setAuthError("");
    const cleanPhone = phone.trim();
    if (!fullName.trim() || !cleanPhone || password.length < 4) {
      setAuthError("Jaza jina, namba ya simu, na nenosiri (angalau herufi 4).");
      return;
    }
    if (users.some((u) => u.phone === cleanPhone)) {
      setAuthError("Namba hii tayari imesajiliwa. Tafadhali ingia (Login).");
      return;
    }

    const newUser = {
      id: `u_${Date.now()}`,
      fullName: fullName.trim(),
      farmName: farmName.trim() || "Shamba Langu",
      phone: cleanPhone,
      password,
      plan,
      txRef: txRef.trim() || "PENDING",
      status: "Pending", // Pending | Active | Suspended
      expiresAt: "",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const nextUsers = [newUser, ...users];
    setUsers(nextUsers);
    saveJson(USERS_KEY, nextUsers);
    setSessionUserId(newUser.id);
    saveJson(SESSION_KEY, newUser.id);

    setFullName("");
    setPhone("");
    setPassword("");
    setTxRef("");
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setAuthError("");
    const found = users.find(
      (u) => u.phone === loginPhone.trim() && u.password === loginPassword
    );
    if (!found) {
      setAuthError("Namba ya simu au nenosiri si sahihi.");
      return;
    }
    setSessionUserId(found.id);
    saveJson(SESSION_KEY, found.id);
    setLoginPassword("");
  };

  const handleDemoLogin = () => {
    const demoId = "u_demo";
    let demoUser = users.find((u) => u.id === demoId);
    if (!demoUser) {
      demoUser = {
        id: demoId,
        fullName: "Mteja wa Demo",
        farmName: "Banda Demo — Kongwa",
        phone: "0700000000",
        password: "demo",
        plan: "Mwezi (10,000 TZS)",
        txRef: "DEMO-PREVIEW",
        status: "Active",
        expiresAt: "2027-01-30",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const next = [demoUser, ...users];
      setUsers(next);
      saveJson(USERS_KEY, next);
    }
    setSessionUserId(demoUser.id);
    saveJson(SESSION_KEY, demoUser.id);
  };

  const handleLogout = () => {
    setSessionUserId(null);
    saveJson(SESSION_KEY, null);
    setAdminUnlocked(false);
    setTab("log");
  };

  const handleSavedLog = (payload) => {
    const next = [{ ...payload, ownerPhone: currentUser?.phone || "" }, ...logs];
    setLogs(next);
    saveJson(LOGS_KEY, next);
  };

  const addVaccine = (e) => {
    e.preventDefault();
    if (!vaxTitle.trim()) return;
    const next = [
      { id: `v_${Date.now()}`, title: vaxTitle.trim(), dueDate: vaxDate, done: false },
      ...vaccines,
    ];
    setVaccines(next);
    saveJson(VACCINES_KEY, next);
    setVaxTitle("");
  };

  const toggleVaccine = (id) => {
    const next = vaccines.map((v) => (v.id === id ? { ...v, done: !v.done } : v));
    setVaccines(next);
    saveJson(VACCINES_KEY, next);
  };

  const addFeed = (e) => {
    e.preventDefault();
    const qty = Number(feedKg || 0);
    if (!feedName.trim() || qty <= 0) return;
    const existing = feedItems.find(
      (f) => f.name.toLowerCase() === feedName.trim().toLowerCase()
    );
    const next = existing
      ? feedItems.map((f) =>
          f.id === existing.id ? { ...f, stockKg: f.stockKg + qty } : f
        )
      : [
          { id: `f_${Date.now()}`, name: feedName.trim(), stockKg: qty, reorderKg: 50 },
          ...feedItems,
        ];
    setFeedItems(next);
    saveJson(FEED_KEY, next);
    setFeedName("");
    setFeedKg(0);
  };

  const exportCsv = () => {
    const headers = ["Date", "Farm", "TotalBirdsAfter", "Eggs", "FeedKg", "SalesTZS", "ExpenseTZS", "MortalityQty", "AgeAtDeath"];
    const rows = logs.map((l) => [
      l.date,
      `"${l.farmName || ""}"`,
      l.totalBirdsAfter ?? "",
      l.eggs ?? 0,
      l.feedKg ?? 0,
      l.salesTzs ?? 0,
      l.expenseTzs ?? 0,
      l.mortality?.qty ?? 0,
      `"${l.mortality?.ageAtDeath || ""}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kukupro-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const setUserStatus = (id, status) => {
    const days = status === "Active" ? 30 : 0;
    const expiresAt =
      status === "Active"
        ? new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)
        : "";
    const next = users.map((u) => (u.id === id ? { ...u, status, expiresAt } : u));
    setUsers(next);
    saveJson(USERS_KEY, next);
  };

  const totalEggs = logs.reduce((s, l) => s + Number(l.eggs || 0), 0);
  const totalSales = logs.reduce((s, l) => s + Number(l.salesTzs || 0), 0);
  const totalExpense = logs.reduce((s, l) => s + Number(l.expenseTzs || 0), 0);
  const netProfit = totalSales - totalExpense;

  // AUTH GATE (Login & Sign Up)
  if (!currentUser) {
    return (
      <div style={ui.authWrap}>
        <div style={ui.authCard}>
          <div style={ui.brandRow}>
            <img src="/icon.svg" alt="KukuPro OS" width={46} height={46} style={{ borderRadius: 12 }} />
            <div>
              <h1 style={{ margin: 0, fontSize: 20, color: "#14532d" }}>KukuPro OS</h1>
              <div style={ui.muted}>Mfumo Kamili wa Ufugaji wa Kuku (PWA)</div>
            </div>
          </div>

          <div style={ui.authSwitch}>
            <button
              type="button"
              onClick={() => { setAuthMode("login"); setAuthError(""); }}
              style={authMode === "login" ? ui.authTabActive : ui.authTab}
            >
              Ingia (Login)
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode("signup"); setAuthError(""); }}
              style={authMode === "signup" ? ui.authTabActive : ui.authTab}
            >
              Jisajili (Sign Up)
            </button>
          </div>

          {authError && <div style={ui.errorBox}>{authError}</div>}

          {authMode === "login" ? (
            <form onSubmit={handleLogin} style={ui.stack}>
              <input
                placeholder="Namba ya simu (mf. 0719...)"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="password"
                placeholder="Nenosiri"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                style={ui.input}
                required
              />
              <button type="submit" style={ui.btn}>Ingia Kwenye Shamba</button>
            </form>
          ) : (
            <form onSubmit={handleSignup} style={ui.stack}>
              <div style={ui.payBox}>
                Vifurushi: <strong>10,000 TZS/mwezi</strong> au <strong>100,000 TZS/mwaka</strong>.
                <br />
                Lipa kwenda: <strong>0719181355</strong> (M-Pesa / Mixx by Yas / Airtel).
              </div>
              <input
                placeholder="Jina kamili la mfugaji"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={ui.input}
                required
              />
              <input
                placeholder="Jina la banda / shamba"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                style={ui.input}
              />
              <input
                placeholder="Namba ya simu"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="password"
                placeholder="Tengeneza nenosiri"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={ui.input}
                required
              />
              <select value={plan} onChange={(e) => setPlan(e.target.value)} style={ui.input}>
                <option>Mwezi (10,000 TZS)</option>
                <option>Mwaka (100,000 TZS)</option>
              </select>
              <input
                placeholder="Namba ya muamala (hiari kwa sasa)"
                value={txRef}
                onChange={(e) => setTxRef(e.target.value)}
                style={ui.input}
              />
              <button type="submit" style={ui.btn}>Fungua Akaunti</button>
            </form>
          )}

          <button type="button" onClick={handleDemoLogin} style={ui.demoBtn}>
            Jaribu Demo (Kwa Wanunuzi)
          </button>

          {!installed && deferredPrompt && (
            <button type="button" onClick={triggerInstall} style={ui.outlineBtn}>
              Install App Kwenye Simu
            </button>
          )}
        </div>
      </div>
    );
  }

  const isActiveMember = currentUser.status === "Active";

  return (
    <div style={ui.page}>
      <header style={ui.header}>
        <div style={ui.brandRow}>
          <img src="/icon.svg" alt="KukuPro OS" width={38} height={38} style={{ borderRadius: 10 }} />
          <div>
            <h1 style={ui.h1}>KukuPro OS</h1>
            <div style={ui.sub}>
              {currentUser.farmName} •{" "}
              <span style={{ color: isActiveMember ? "#bbf7d0" : "#fde68a" }}>
                {currentUser.status}
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {!installed && deferredPrompt && (
            <button onClick={triggerInstall} style={ui.installBtn}>Install</button>
          )}
          <button onClick={handleLogout} style={ui.logoutBtn}>Toka</button>
        </div>
      </header>

      {!isActiveMember && (
        <div style={ui.bannerWarn}>
          Akaunti yako ipo <strong>{currentUser.status}</strong>. Lipa <strong>{currentUser.plan}</strong> kwenda{" "}
          <strong>0719181355</strong> (Ref: {currentUser.txRef}) kisha Admin athibitishe ili kufungua ufikiaji kamili.
        </div>
      )}

      <nav style={ui.nav}>
        {[
          ["log", "Smart Log"],
          ["health", "Chanjo"],
          ["feed", "Ghala"],
          ["reports", "Ripoti"],
          ["admin", "Admin"],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            style={tab === id ? ui.tabActive : ui.tab}
          >
            {label}
          </button>
        ))}
      </nav>

      <main style={ui.main}>
        {tab === "log" && (
          <>
            <div style={ui.kpiGrid}>
              <div style={ui.kpi}><span>Mayai</span><strong>{totalEggs}</strong></div>
              <div style={ui.kpi}><span>Mauzo</span><strong>{totalSales.toLocaleString()}</strong></div>
              <div style={ui.kpi}>
                <span>Faida</span>
                <strong style={{ color: netProfit >= 0 ? "#166534" : "#991b1b" }}>
                  {netProfit.toLocaleString()}
                </strong>
              </div>
            </div>
            <SmartDailyLogAuto
              farmName={currentUser.farmName}
              onSaveLog={handleSavedLog}
            />
          </>
        )}

        {tab === "health" && (
          <div style={ui.card}>
            <h3 style={ui.h3}>Chanjo & Ratiba ya Afya</h3>
            <form onSubmit={addVaccine} style={ui.stack}>
              <input
                placeholder="Jina la chanjo / dawa"
                value={vaxTitle}
                onChange={(e) => setVaxTitle(e.target.value)}
                style={ui.input}
              />
              <div style={ui.row2}>
                <input
                  type="date"
                  value={vaxDate}
                  onChange={(e) => setVaxDate(e.target.value)}
                  style={ui.input}
                />
                <button type="submit" style={ui.btn}>+ Ongeza</button>
              </div>
            </form>
            {vaccines.map((v) => (
              <div key={v.id} style={ui.rowCard}>
                <div>
                  <strong style={{ textDecoration: v.done ? "line-through" : "none" }}>
                    {v.title}
                  </strong>
                  <div style={ui.muted}>Tarehe: {v.dueDate}</div>
                </div>
                <button onClick={() => toggleVaccine(v.id)} style={ui.smallBtn}>
                  {v.done ? "Imekamilika" : "Kamilisha"}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "feed" && (
          <div style={ui.card}>
            <h3 style={ui.h3}>Ghala la Chakula</h3>
            <form onSubmit={addFeed} style={ui.row2}>
              <input
                placeholder="Aina ya chakula"
                value={feedName}
                onChange={(e) => setFeedName(e.target.value)}
                style={ui.input}
              />
              <input
                type="number"
                min="1"
                placeholder="Kg"
                value={feedKg}
                onChange={(e) => setFeedKg(e.target.value)}
                style={ui.input}
              />
              <button type="submit" style={ui.btn}>+ Weka</button>
            </form>
            {feedItems.map((f) => {
              const low = f.stockKg <= f.reorderKg;
              return (
                <div key={f.id} style={ui.rowCard}>
                  <div>
                    <strong>{f.name}</strong>
                    <div style={{ fontSize: 12, color: low ? "#991b1b" : "#475569" }}>
                      Akiba: {f.stockKg} Kg {low ? "• PUNGUA (Agiza upya)" : ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === "reports" && (
          <div style={ui.card}>
            <h3 style={ui.h3}>Ripoti & Historia ({logs.length})</h3>
            <div style={ui.row2}>
              <button onClick={exportCsv} style={ui.btn}>Pakua CSV</button>
              <button onClick={() => window.print()} style={ui.outlineBtn}>Chapisha / PDF</button>
            </div>
            {logs.length === 0 ? (
              <p style={ui.muted}>Hakuna rekodi zilizohifadhiwa bado.</p>
            ) : (
              logs.map((l) => (
                <div key={l.id} style={ui.rowCard}>
                  <div>
                    <strong>{l.date}</strong> • Kuku: {l.totalBirdsAfter}
                    {l.mortality && (
                      <div style={ui.warn}>
                        Vifo: {l.mortality.qty} ({l.mortality.batchName} — {l.mortality.ageAtDeath})
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: "right", fontSize: 12 }}>
                    <div>Mayai: {l.eggs}</div>
                    <div>Faida: {(l.salesTzs - l.expenseTzs).toLocaleString()} TZS</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "admin" && (
          <div style={ui.card}>
            {!adminUnlocked ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (adminPinInput === adminPin) {
                    setAdminUnlocked(true);
                    setAdminError("");
                  } else {
                    setAdminError("PIN ya Admin si sahihi.");
                  }
                }}
                style={ui.stack}
              >
                <h3 style={ui.h3}>Admin Panel (Uthibitisho wa Malipo)</h3>
                {adminError && <div style={ui.errorBox}>{adminError}</div>}
                <input
                  type="password"
                  placeholder="Weka Admin PIN (chaguo-msingi: 0719181355)"
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value)}
                  style={ui.input}
                />
                <button type="submit" style={ui.btn}>Fungua Admin</button>
              </form>
            ) : (
              <div style={ui.stack}>
                <div style={ui.rowBetween}>
                  <h3 style={ui.h3}>Wateja Waliojisajili ({users.length})</h3>
                  <button onClick={() => setAdminUnlocked(false)} style={ui.smallBtn}>Funga</button>
                </div>

                {users.map((u) => (
                  <div key={u.id} style={ui.rowCard}>
                    <div>
                      <strong>{u.fullName}</strong> • {u.phone}
                      <div style={ui.muted}>
                        {u.farmName} • {u.plan} • Ref: {u.txRef} •{" "}
                        <strong>{u.status}</strong> {u.expiresAt ? `(Hadi ${u.expiresAt})` : ""}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => setUserStatus(u.id, "Active")} style={ui.smallBtn}>
                        Approve
                      </button>
                      <button onClick={() => setUserStatus(u.id, "Suspended")} style={ui.warnBtn}>
                        Suspend
                      </button>
                    </div>
                  </div>
                ))}

                <div style={{ marginTop: 8 }}>
                  <div style={ui.muted}>Badilisha Admin PIN:</div>
                  <input
                    value={adminPin}
                    onChange={(e) => {
                      setAdminPin(e.target.value);
                      saveJson(ADMIN_PIN_KEY, e.target.value);
                    }}
                    style={ui.input}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const ui = {
  authWrap: { minHeight: "100vh", background: "#f0fdf4", display: "grid", placeItems: "center", padding: 14, fontFamily: "system-ui, sans-serif" },
  authCard: { width: "100%", maxWidth: 420, background: "#fff", borderRadius: 16, padding: 18, border: "1px solid #bbf7d0", display: "grid", gap: 12 },
  authSwitch: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, background: "#dcfce7", padding: 4, borderRadius: 10 },
  authTab: { padding: 9, border: 0, borderRadius: 8, background: "transparent", color: "#14532d", fontWeight: 600, cursor: "pointer" },
  authTabActive: { padding: 9, border: 0, borderRadius: 8, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer" },
  payBox: { background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: 10, fontSize: 12, color: "#14532d" },
  errorBox: { background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: 9, borderRadius: 8, fontSize: 12 },
  demoBtn: { padding: 10, borderRadius: 10, border: "1px solid #166534", background: "#dcfce7", color: "#14532d", fontWeight: 700, cursor: "pointer" },
  outlineBtn: { padding: 10, borderRadius: 10, border: "1px solid #166534", background: "#fff", color: "#166534", fontWeight: 700, cursor: "pointer" },
  page: { minHeight: "100vh", background: "#f0fdf4", fontFamily: "system-ui, sans-serif", color: "#0f172a" },
  header: { background: "#14532d", color: "#fff", padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 },
  brandRow: { display: "flex", alignItems: "center", gap: 10 },
  h1: { margin: 0, fontSize: 17 },
  sub: { fontSize: 12, opacity: 0.92 },
  installBtn: { background: "#bbf7d0", color: "#14532d", border: 0, borderRadius: 8, padding: "7px 10px", fontWeight: 700, cursor: "pointer", fontSize: 12 },
  logoutBtn: { background: "#166534", color: "#fff", border: "1px solid #86efac", borderRadius: 8, padding: "7px 10px", fontWeight: 600, cursor: "pointer", fontSize: 12 },
  bannerWarn: { background: "#fef9c3", color: "#713f12", padding: "8px 14px", fontSize: 12, borderBottom: "1px solid #fde047" },
  nav: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 5, padding: 8, background: "#dcfce7" },
  tab: { padding: 8, borderRadius: 8, border: 0, background: "#fff", color: "#14532d", fontWeight: 600, cursor: "pointer", fontSize: 12 },
  tabActive: { padding: 8, borderRadius: 8, border: 0, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 12 },
  main: { maxWidth: 740, margin: "0 auto", padding: 12, display: "grid", gap: 12 },
  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 },
  kpi: { background: "#fff", borderRadius: 12, padding: 12, border: "1px solid #bbf7d0", display: "grid", gap: 4 },
  card: { background: "#fff", borderRadius: 14, padding: 14, border: "1px solid #e5e7eb", display: "grid", gap: 10 },
  h3: { margin: 0, color: "#14532d" },
  muted: { fontSize: 12, color: "#475569", margin: 0 },
  warn: { fontSize: 12, color: "#991b1b", marginTop: 2 },
  stack: { display: "grid", gap: 9 },
  row2: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 8 },
  rowCard: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: 10, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" },
  rowBetween: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  input: { padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14, width: "100%", boxSizing: "border-box" },
  btn: { padding: 11, borderRadius: 10, border: 0, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer" },
  smallBtn: { padding: "6px 10px", borderRadius: 8, border: 0, background: "#15803d", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 12 },
  warnBtn: { padding: "6px 10px", borderRadius: 8, border: 0, background: "#991b1b", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 12 },
};
