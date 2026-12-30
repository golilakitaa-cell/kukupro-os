import React, { useEffect, useState } from "react";
import SmartDailyLogAuto from "./components/SmartDailyLogAuto.jsx";
import AuthPage from "./components/AuthPage.jsx";

const LOGS_KEY = "kukupro_smart_logs_v1";
const MEMBERS_KEY = "kukupro_members_v1";
const ADMIN_PIN_KEY = "kukupro_admin_pin_v1";
const SESSION_KEY = "kukupro_session_v1";

export default function App() {
  const [tab, setTab] = useState("log");
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (_) {
      return null;
    }
  });

  const [logs, setLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LOGS_KEY) || "[]");
    } catch (_) {
      return [];
    }
  });

  const [members, setMembers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(MEMBERS_KEY) || "[]");
    } catch (_) {
      return [];
    }
  });

  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminInput, setAdminInput] = useState("");
  const [adminPin, setAdminPin] = useState(() => {
    try {
      return localStorage.getItem(ADMIN_PIN_KEY) || "0719181355";
    } catch (_) {
      return "0719181355";
    }
  });

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [plan, setPlan] = useState("Mwezi (10,000 TZS)");
  const [txRef, setTxRef] = useState("");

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

  const handleSavedLog = (payload) => {
    setLogs((prev) => {
      const next = [payload, ...prev];
      try {
        localStorage.setItem(LOGS_KEY, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    const entry = {
      id: `m_${Date.now()}`,
      fullName: fullName.trim(),
      phone: phone.trim(),
      pin: pin.trim() || "1234",
      plan,
      txRef: txRef.trim() || "PENDING",
      status: "Pending",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const updated = [entry, ...members];
    setMembers(updated);
    try {
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(updated));
    } catch (_) {}
    setFullName("");
    setPhone("");
    setPin("");
    setTxRef("");
    setTab("admin");
  };

  const toggleApprove = (id) => {
    const updated = members.map((m) =>
      m.id === id ? { ...m, status: m.status === "Active" ? "Pending" : "Active" } : m
    );
    setMembers(updated);
    try {
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(updated));
    } catch (_) {}
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  };

  if (!currentUser) {
    return (
      <AuthPage
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          try {
            localStorage.setItem(SESSION_KEY, JSON.stringify(user));
          } catch (_) {}
        }}
      />
    );
  }

  const totalEggs = logs.reduce((s, l) => s + Number(l.eggs || 0), 0);
  const totalSales = logs.reduce((s, l) => s + Number(l.salesTzs || 0), 0);
  const totalExpense = logs.reduce((s, l) => s + Number(l.expenseTzs || 0), 0);

  return (
    <div style={ui.page}>
      <header style={ui.header}>
        <div style={ui.brandRow}>
          <img src="/icon.svg" alt="KukuPro OS" width={40} height={40} style={{ borderRadius: 10 }} />
          <div>
            <h1 style={ui.h1}>KukuPro OS</h1>
            <div style={ui.sub}>Karibu, {currentUser.fullName}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {!installed && deferredPrompt && (
            <button onClick={triggerInstall} style={ui.installBtn}>
              Install
            </button>
          )}
          <button onClick={handleLogout} style={ui.logoutBtn}>
            Toka
          </button>
        </div>
      </header>

      <nav style={ui.nav}>
        <button onClick={() => setTab("log")} style={tab === "log" ? ui.tabActive : ui.tab}>
          Smart Log
        </button>
        <button onClick={() => setTab("history")} style={tab === "history" ? ui.tabActive : ui.tab}>
          Historia ({logs.length})
        </button>
        <button onClick={() => setTab("join")} style={tab === "join" ? ui.tabActive : ui.tab}>
          Uanachama
        </button>
        <button onClick={() => setTab("admin")} style={tab === "admin" ? ui.tabActive : ui.tab}>
          Admin
        </button>
      </nav>

      <main style={ui.main}>
        {tab === "log" && (
          <>
            <div style={ui.kpiGrid}>
              <div style={ui.kpi}><span>Mayai</span><strong>{totalEggs}</strong></div>
              <div style={ui.kpi}><span>Mauzo</span><strong>{totalSales.toLocaleString()}</strong></div>
              <div style={ui.kpi}><span>Gharama</span><strong>{totalExpense.toLocaleString()}</strong></div>
            </div>
            <SmartDailyLogAuto onSaveLog={handleSavedLog} />
          </>
        )}

        {tab === "history" && (
          <div style={ui.card}>
            <h3 style={ui.h3}>Historia ya Rekodi</h3>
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

        {tab === "join" && (
          <form onSubmit={handleRegister} style={ui.card}>
            <h3 style={ui.h3}>Usajili & Malipo</h3>
            <p style={ui.muted}>
              Vifurushi: <strong>10,000 TZS/mwezi</strong> au <strong>100,000 TZS/mwaka</strong>. Lipa kwenda <strong>0719181355</strong> (M-Pesa / Mixx by Yas / Airtel Money).
            </p>
            <input
              placeholder="Jina kamili"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={ui.input}
              required
            />
            <input
              placeholder="Namba ya simu (mf. 0719...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={ui.input}
              required
            />
            <input
              type="password"
              placeholder="PIN ya kuingia (default 1234)"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              style={ui.input}
            />
            <select value={plan} onChange={(e) => setPlan(e.target.value)} style={ui.input}>
              <option>Mwezi (10,000 TZS)</option>
              <option>Mwaka (100,000 TZS)</option>
            </select>
            <input
              placeholder="Namba ya muamala / Kumbukumbu"
              value={txRef}
              onChange={(e) => setTxRef(e.target.value)}
              style={ui.input}
            />
            <button type="submit" style={ui.btn}>Tuma Ombi la Uanachama</button>
          </form>
        )}

        {tab === "admin" && (
          <div style={ui.card}>
            {!adminUnlocked ? (
              <>
                <h3 style={ui.h3}>Ingia Admin</h3>
                <input
                  type="password"
                  placeholder="Weka PIN ya Admin"
                  value={adminInput}
                  onChange={(e) => setAdminInput(e.target.value)}
                  style={ui.input}
                />
                <button
                  onClick={() => {
                    if (adminInput === adminPin) setAdminUnlocked(true);
                  }}
                  style={ui.btn}
                >
                  Fungua Admin
                </button>
              </>
            ) : (
              <>
                <div style={ui.rowBetween}>
                  <h3 style={ui.h3}>Usimamizi wa Wanachama</h3>
                  <button onClick={() => setAdminUnlocked(false)} style={ui.smallBtn}>Funga</button>
                </div>
                {members.length === 0 ? (
                  <p style={ui.muted}>Hakuna maombi ya wanachama bado.</p>
                ) : (
                  members.map((m) => (
                    <div key={m.id} style={ui.rowCard}>
                      <div>
                        <strong>{m.fullName}</strong> ({m.phone})
                        <div style={ui.muted}>{m.plan} • Ref: {m.txRef} • PIN: {m.pin || "1234"}</div>
                      </div>
                      <button onClick={() => toggleApprove(m.id)} style={ui.smallBtn}>
                        {m.status === "Active" ? "Active" : "Approve"}
                      </button>
                    </div>
                  ))
                )}
                <div style={{ marginTop: 10 }}>
                  <label style={ui.muted}>Badilisha Admin PIN:</label>
                  <input
                    value={adminPin}
                    onChange={(e) => {
                      setAdminPin(e.target.value);
                      try {
                        localStorage.setItem(ADMIN_PIN_KEY, e.target.value);
                      } catch (_) {}
                    }}
                    style={ui.input}
                  />
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const ui = {
  page: { minHeight: "100vh", background: "#f0fdf4", fontFamily: "system-ui, sans-serif", color: "#0f172a" },
  header: { background: "#14532d", color: "#fff", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  brandRow: { display: "flex", alignItems: "center", gap: 10 },
  h1: { margin: 0, fontSize: 18 },
  sub: { fontSize: 12, opacity: 0.9 },
  installBtn: { background: "#bbf7d0", color: "#14532d", border: 0, borderRadius: 8, padding: "8px 10px", fontWeight: 700, cursor: "pointer", fontSize: 12 },
  logoutBtn: { background: "#dcfce7", color: "#14532d", border: 0, borderRadius: 8, padding: "8px 10px", fontWeight: 700, cursor: "pointer", fontSize: 12 },
  nav: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, padding: 10, background: "#dcfce7" },
  tab: { padding: 8, borderRadius: 8, border: 0, background: "#fff", color: "#14532d", fontWeight: 600, cursor: "pointer", fontSize: 12 },
  tabActive: { padding: 8, borderRadius: 8, border: 0, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 12 },
  main: { maxWidth: 680, margin: "0 auto", padding: 12, display: "grid", gap: 12 },
  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 },
  kpi: { background: "#fff", borderRadius: 12, padding: 12, border: "1px solid #bbf7d0", display: "grid", gap: 4 },
  card: { background: "#fff", borderRadius: 14, padding: 14, border: "1px solid #e5e7eb", display: "grid", gap: 10 },
  h3: { margin: 0, color: "#14532d" },
  muted: { fontSize: 12, color: "#475569", margin: 0 },
  warn: { fontSize: 12, color: "#991b1b", marginTop: 2 },
  rowCard: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: 10, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" },
  rowBetween: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  input: { padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14 },
  btn: { padding: 11, borderRadius: 10, border: 0, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer" },
  smallBtn: { padding: "6px 10px", borderRadius: 8, border: 0, background: "#15803d", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 12 },
};
