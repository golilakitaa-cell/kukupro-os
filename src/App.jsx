import React, { useEffect, useState } from "react";
import SmartDailyLogAuto from "./components/SmartDailyLogAuto.jsx";

const LOGS_KEY = "kukupro_smart_logs_v1";
const MEMBERS_KEY = "kukupro_members_v1";
const ADMIN_PIN_KEY = "kukupro_admin_pin_v1";
const SESSION_KEY = "kukupro_session_v1";

const PAYMENT_INFO = [
  {
    id: "mpesa",
    label: "Lipa kwa M-Pesa",
    value: "36926979",
    holder: "KukuPro OS",
    note: "Mitandao yote / M-Pesa",
  },
  {
    id: "airtel",
    label: "Airtel Money / TIPS",
    value: "149388858",
    holder: "ISDORY MASALU",
    note: "Simu mitandao yote au benki",
  },
  {
    id: "mixx",
    label: "Mixx by Yas / TIPS",
    value: "43670663",
    holder: "ISDORY ROBERT MASALU",
    note: "Scan QR au Lipa kwa simu / Benki",
  },
  {
    id: "usd",
    label: "USD Account",
    value: "5528215076246",
    holder: "ISDORY ROBERT MASALU",
    note: "Malipo ya kimataifa (USD)",
  },
];

function PaymentBox({ copiedKey, onCopy }) {
  return (
    <div style={ui.payCard}>
      <div style={ui.payTitle}>Maelezo ya Malipo (Uanachama)</div>
      <div style={ui.muted}>
        Vifurushi: <strong>10,000 TZS/mwezi</strong> au{" "}
        <strong>100,000 TZS/mwaka</strong>. Lipa kisha weka namba ya muamala.
      </div>
      <div style={ui.payGrid}>
        {PAYMENT_INFO.map((item) => (
          <div key={item.id} style={ui.payItem}>
            <div style={{ display: "grid", gap: 2 }}>
              <span style={ui.payLabel}>{item.label}</span>
              <strong style={ui.payValue}>{item.value}</strong>
              <span style={ui.payMeta}>
                {item.holder} • {item.note}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onCopy(item.id, item.value)}
              style={ui.copyBtn}
            >
              {copiedKey === item.id ? "Imenakiliwa" : "Copy"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("log");
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (_) {
      return null;
    }
  });

  // Auth screen states
  const [authMode, setAuthMode] = useState("login"); // "login" | "register" | "admin"
  const [authPhone, setAuthPhone] = useState("");
  const [authPin, setAuthPin] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPlan, setAuthPlan] = useState("Mwezi (10,000 TZS)");
  const [authTxRef, setAuthTxRef] = useState("");
  const [authMsg, setAuthMsg] = useState({ type: "", text: "" });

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

  // Form states inside Uanachama tab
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

  const handleCopy = async (id, text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(""), 1800);
    } catch (_) {}
  };

  const saveMembers = (updated) => {
    setMembers(updated);
    try {
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(updated));
    } catch (_) {}
  };

  const saveSession = (user) => {
    setCurrentUser(user);
    try {
      if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  };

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

  const handleAuthRegister = (e) => {
    e.preventDefault();
    setAuthMsg({ type: "", text: "" });

    const cleanName = authName.trim();
    const cleanPhone = authPhone.trim();
    const cleanPin = authPin.trim();

    if (!cleanName || !cleanPhone || cleanPin.length < 4) {
      setAuthMsg({
        type: "error",
        text: "Jaza jina, simu, na PIN (angalau tarakimu 4).",
      });
      return;
    }

    if (members.some((m) => m.phone === cleanPhone)) {
      setAuthMsg({
        type: "error",
        text: "Namba hii tayari imesajiliwa. Tumia Login.",
      });
      return;
    }

    const newMember = {
      id: `m_${Date.now()}`,
      fullName: cleanName,
      phone: cleanPhone,
      pin: cleanPin,
      plan: authPlan,
      txRef: authTxRef.trim() || "PENDING",
      status: "Pending",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    saveMembers([newMember, ...members]);
    setAuthName("");
    setAuthPin("");
    setAuthTxRef("");
    setAuthMode("login");
    setAuthMsg({
      type: "success",
      text: "Usajili umetumwa! Admin akisha-approve utaweza kuingia.",
    });
  };

  const handleAuthLogin = (e) => {
    e.preventDefault();
    setAuthMsg({ type: "", text: "" });

    const cleanPhone = authPhone.trim();
    const cleanPin = authPin.trim();

    const user = members.find(
      (m) => m.phone === cleanPhone && (m.pin || "1234") === cleanPin
    );

    if (!user) {
      setAuthMsg({ type: "error", text: "Namba ya simu au PIN si sahihi." });
      return;
    }
    if (user.status !== "Active") {
      setAuthMsg({
        type: "error",
        text: "Akaunti bado ni Pending. Subiri Admin a-approve.",
      });
      return;
    }

    saveSession(user);
  };

  const handleAdminGateLogin = (e) => {
    e.preventDefault();
    setAuthMsg({ type: "", text: "" });
    if (authPin.trim() !== adminPin) {
      setAuthMsg({ type: "error", text: "PIN ya Admin si sahihi." });
      return;
    }
    setAdminUnlocked(true);
    setTab("admin");
    saveSession({
      id: "admin",
      fullName: "Admin",
      phone: adminPin,
      role: "admin",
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
    saveMembers([entry, ...members]);
    setFullName("");
    setPhone("");
    setPin("");
    setTxRef("");
    setTab("admin");
  };

  const toggleApprove = (id) => {
    const updated = members.map((m) =>
      m.id === id
        ? { ...m, status: m.status === "Active" ? "Pending" : "Active" }
        : m
    );
    saveMembers(updated);
  };

  if (!currentUser) {
    return (
      <div style={ui.authPage}>
        <div style={ui.authBox}>
          <div style={{ textAlign: "center", display: "grid", gap: 4 }}>
            <img
              src="/icon.svg"
              alt="KukuPro OS"
              width={48}
              height={48}
              style={{ borderRadius: 12, margin: "0 auto" }}
            />
            <h1 style={{ margin: 0, fontSize: 22, color: "#14532d" }}>
              KukuPro OS
            </h1>
            <div style={ui.muted}>Jisajili au Ingia kufungua Dashboard</div>
          </div>

          <div style={ui.authTabs}>
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthMsg({ type: "", text: "" });
              }}
              style={authMode === "login" ? ui.tabActive : ui.tab}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthMsg({ type: "", text: "" });
              }}
              style={authMode === "register" ? ui.tabActive : ui.tab}
            >
              Jisajili
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("admin");
                setAuthMsg({ type: "", text: "" });
              }}
              style={authMode === "admin" ? ui.tabActive : ui.tab}
            >
              Admin
            </button>
          </div>

          {authMsg.text && (
            <div style={authMsg.type === "error" ? ui.errBox : ui.okBox}>
              {authMsg.text}
            </div>
          )}

          {authMode === "login" && (
            <form onSubmit={handleAuthLogin} style={{ display: "grid", gap: 10 }}>
              <input
                type="tel"
                placeholder="Namba ya simu (mf. 0719...)"
                value={authPhone}
                onChange={(e) => setAuthPhone(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="password"
                placeholder="PIN yako"
                value={authPin}
                onChange={(e) => setAuthPin(e.target.value)}
                style={ui.input}
                required
              />
              <button type="submit" style={ui.btn}>
                Ingia Dashboard
              </button>
            </form>
          )}

          {authMode === "register" && (
            <form
              onSubmit={handleAuthRegister}
              style={{ display: "grid", gap: 10 }}
            >
              <PaymentBox copiedKey={copiedKey} onCopy={handleCopy} />
              <input
                placeholder="Jina kamili"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="tel"
                placeholder="Namba ya simu"
                value={authPhone}
                onChange={(e) => setAuthPhone(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="password"
                placeholder="Tengeneza PIN (angalau 4)"
                value={authPin}
                onChange={(e) => setAuthPin(e.target.value)}
                style={ui.input}
                required
              />
              <select
                value={authPlan}
                onChange={(e) => setAuthPlan(e.target.value)}
                style={ui.input}
              >
                <option>Mwezi (10,000 TZS)</option>
                <option>Mwaka (100,000 TZS)</option>
              </select>
              <input
                placeholder="Namba ya muamala / Kumbukumbu"
                value={authTxRef}
                onChange={(e) => setAuthTxRef(e.target.value)}
                style={ui.input}
              />
              <button type="submit" style={ui.btn}>
                Tuma Usajili
              </button>
            </form>
          )}

          {authMode === "admin" && (
            <form
              onSubmit={handleAdminGateLogin}
              style={{ display: "grid", gap: 10 }}
            >
              <input
                type="password"
                placeholder="PIN ya Admin"
                value={authPin}
                onChange={(e) => setAuthPin(e.target.value)}
                style={ui.input}
                required
              />
              <button type="submit" style={ui.btn}>
                Fungua Admin
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const totalEggs = logs.reduce((s, l) => s + Number(l.eggs || 0), 0);
  const totalSales = logs.reduce((s, l) => s + Number(l.salesTzs || 0), 0);
  const totalExpense = logs.reduce((s, l) => s + Number(l.expenseTzs || 0), 0);

  return (
    <div style={ui.page}>
      <header style={ui.header}>
        <div style={ui.brandRow}>
          <img
            src="/icon.svg"
            alt="KukuPro OS"
            width={40}
            height={40}
            style={{ borderRadius: 10 }}
          />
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
          <button
            onClick={() => {
              setAdminUnlocked(false);
              saveSession(null);
            }}
            style={ui.installBtn}
          >
            Toka
          </button>
        </div>
      </header>

      <nav style={ui.nav}>
        <button
          onClick={() => setTab("log")}
          style={tab === "log" ? ui.tabActive : ui.tab}
        >
          Smart Log
        </button>
        <button
          onClick={() => setTab("history")}
          style={tab === "history" ? ui.tabActive : ui.tab}
        >
          Historia ({logs.length})
        </button>
        <button
          onClick={() => setTab("join")}
          style={tab === "join" ? ui.tabActive : ui.tab}
        >
          Uanachama
        </button>
        <button
          onClick={() => setTab("admin")}
          style={tab === "admin" ? ui.tabActive : ui.tab}
        >
          Admin
        </button>
      </nav>

      <main style={ui.main}>
        {tab === "log" && (
          <>
            <div style={ui.kpiGrid}>
              <div style={ui.kpi}>
                <span>Mayai</span>
                <strong>{totalEggs}</strong>
              </div>
              <div style={ui.kpi}>
                <span>Mauzo</span>
                <strong>{totalSales.toLocaleString()}</strong>
              </div>
              <div style={ui.kpi}>
                <span>Gharama</span>
                <strong>{totalExpense.toLocaleString()}</strong>
              </div>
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
                        Vifo: {l.mortality.qty} ({l.mortality.batchName} —{" "}
                        {l.mortality.ageAtDeath})
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: "right", fontSize: 12 }}>
                    <div>Mayai: {l.eggs}</div>
                    <div>
                      Faida: {(l.salesTzs - l.expenseTzs).toLocaleString()} TZS
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "join" && (
          <form onSubmit={handleRegister} style={ui.card}>
            <h3 style={ui.h3}>Usajili & Malipo</h3>
            <PaymentBox copiedKey={copiedKey} onCopy={handleCopy} />
            <input
              placeholder="Jina kamili"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={ui.input}
              required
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
              placeholder="PIN (default 1234)"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              style={ui.input}
            />
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              style={ui.input}
            >
              <option>Mwezi (10,000 TZS)</option>
              <option>Mwaka (100,000 TZS)</option>
            </select>
            <input
              placeholder="Namba ya muamala"
              value={txRef}
              onChange={(e) => setTxRef(e.target.value)}
              style={ui.input}
            />
            <button type="submit" style={ui.btn}>
              Tuma Ombi la Uanachama
            </button>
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
                  <button
                    onClick={() => setAdminUnlocked(false)}
                    style={ui.smallBtn}
                  >
                    Funga
                  </button>
                </div>
                {members.length === 0 ? (
                  <p style={ui.muted}>Hakuna maombi ya wanachama bado.</p>
                ) : (
                  members.map((m) => (
                    <div key={m.id} style={ui.rowCard}>
                      <div>
                        <strong>{m.fullName}</strong> ({m.phone})
                        <div style={ui.muted}>
                          {m.plan} • Ref: {m.txRef} • PIN: {m.pin || "1234"}
                        </div>
                      </div>
                      <button
                        onClick={() => toggleApprove(m.id)}
                        style={ui.smallBtn}
                      >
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
  authPage: {
    minHeight: "100vh",
    background: "#f0fdf4",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    fontFamily: "system-ui, sans-serif",
  },
  authBox: {
    width: "100%",
    maxWidth: 440,
    background: "#fff",
    borderRadius: 16,
    padding: 18,
    border: "1px solid #bbf7d0",
    display: "grid",
    gap: 12,
  },
  authTabs: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 },
  errBox: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: 10,
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
  },
  okBox: {
    background: "#dcfce7",
    color: "#166534",
    padding: 10,
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
  },
  payCard: {
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    borderRadius: 12,
    padding: 12,
    display: "grid",
    gap: 8,
  },
  payTitle: { fontSize: 13, fontWeight: 700, color: "#14532d" },
  payGrid: { display: "grid", gap: 6 },
  payItem: {
    background: "#fff",
    border: "1px solid #dcfce7",
    borderRadius: 10,
    padding: "8px 10px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  payLabel: { fontSize: 11, fontWeight: 700, color: "#166534" },
  payValue: { fontSize: 14, color: "#0f172a", letterSpacing: 0.4 },
  payMeta: { fontSize: 10, color: "#475569" },
  copyBtn: {
    padding: "6px 10px",
    borderRadius: 7,
    border: 0,
    background: "#166534",
    color: "#fff",
    fontWeight: 600,
    fontSize: 11,
    cursor: "pointer",
    flexShrink: 0,
  },
  page: {
    minHeight: "100vh",
    background: "#f0fdf4",
    fontFamily: "system-ui, sans-serif",
    color: "#0f172a",
  },
  header: {
    background: "#14532d",
    color: "#fff",
    padding: "14px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandRow: { display: "flex", alignItems: "center", gap: 10 },
  h1: { margin: 0, fontSize: 18 },
  sub: { fontSize: 12, opacity: 0.9 },
  installBtn: {
    background: "#bbf7d0",
    color: "#14532d",
    border: 0,
    borderRadius: 8,
    padding: "8px 10px",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 12,
  },
  nav: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 6,
    padding: 10,
    background: "#dcfce7",
  },
  tab: {
    padding: 8,
    borderRadius: 8,
    border: 0,
    background: "#fff",
    color: "#14532d",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: 12,
  },
  tabActive: {
    padding: 8,
    borderRadius: 8,
    border: 0,
    background: "#166534",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 12,
  },
  main: { maxWidth: 680, margin: "0 auto", padding: 12, display: "grid", gap: 12 },
  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 },
  kpi: {
    background: "#fff",
    borderRadius: 12,
    padding: 12,
    border: "1px solid #bbf7d0",
    display: "grid",
    gap: 4,
  },
  card: {
    background: "#fff",
    borderRadius: 14,
    padding: 14,
    border: "1px solid #e5e7eb",
    display: "grid",
    gap: 10,
  },
  h3: { margin: 0, color: "#14532d" },
  muted: { fontSize: 12, color: "#475569", margin: 0 },
  warn: { fontSize: 12, color: "#991b1b", marginTop: 2 },
  rowCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
  },
  rowBetween: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  input: {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    fontSize: 14,
  },
  btn: {
    padding: 11,
    borderRadius: 10,
    border: 0,
    background: "#166534",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  smallBtn: {
    padding: "6px 10px",
    borderRadius: 8,
    border: 0,
    background: "#15803d",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: 12,
  },
};
