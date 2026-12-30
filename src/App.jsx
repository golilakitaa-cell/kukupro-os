import React, { useEffect, useMemo, useState } from "react";
import SmartDailyLogAuto from "./components/SmartDailyLogAuto.jsx";

const PAYMENT_NUMBER = "0719181355";
const ADMIN_PHONE = "0719181355";

const STORAGE_USERS = "kukupro_users_v1";
const STORAGE_SESSION = "kukupro_session_v1";
const STORAGE_LOGS = "kukupro_smart_logs_v1";

const DEFAULT_USERS = [
  {
    id: "admin_1",
    name: "Admin KukuPro",
    phone: ADMIN_PHONE,
    password: "",
    role: "admin",
    plan: "Mwaka (100,000 TZS)",
    status: "active",
    txRef: "ADMIN-ROOT",
  },
];

function safeLoad(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function safeSave(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

export default function App() {
  const [users, setUsers] = useState(() => safeLoad(STORAGE_USERS, DEFAULT_USERS));
  const [session, setSession] = useState(() => safeLoad(STORAGE_SESSION, null));
  const [logs, setLogs] = useState(() => safeLoad(STORAGE_LOGS, []));

  // Auth & Membership state
  const [authMode, setAuthMode] = useState("login"); // "login" | "register" | "pay"
  const [phoneInput, setPhoneInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [planInput, setPlanInput] = useState("Mwezi (10,000 TZS)");
  const [txRefInput, setTxRefInput] = useState("");
  const [pendingUserId, setPendingUserId] = useState(null);
  const [notice, setNotice] = useState("");

  // App tabs
  const [activeTab, setActiveTab] = useState("log"); // "log" | "history" | "admin"

  // PWA Install Prompt
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    safeSave(STORAGE_USERS, users);
  }, [users]);

  useEffect(() => {
    safeSave(STORAGE_SESSION, session);
  }, [session]);

  useEffect(() => {
    safeSave(STORAGE_LOGS, logs);
  }, [logs]);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setNotice("KukuPro OS imesakinishwa kwenye kifaa chako.");
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      setNotice("Tumia menyu ya Chrome (⋮) -> Install app / Add to Home screen.");
      return;
    }
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const normalizePhone = (v) => v.replace(/\s+/g, "").trim();

  const handleRegister = (e) => {
    e.preventDefault();
    const cleanPhone = normalizePhone(phoneInput);
    if (!nameInput.trim() || !cleanPhone || passwordInput.length < 4) {
      setNotice("Weka jina, namba ya simu, na nenosiri (angalau herufi 4).");
      return;
    }

    const exists = users.some((u) => normalizePhone(u.phone) === cleanPhone);
    if (exists) {
      setNotice("Namba hii tayari imesajiliwa. Tafadhali ingia (Login).");
      return;
    }

    const newUser = {
      id: `usr_${Date.now()}`,
      name: nameInput.trim(),
      phone: cleanPhone,
      password: passwordInput,
      role: cleanPhone === ADMIN_PHONE ? "admin" : "farmer",
      plan: planInput,
      status: cleanPhone === ADMIN_PHONE ? "active" : "pending_payment",
      txRef: "",
    };

    setUsers((prev) => [newUser, ...prev]);
    setPendingUserId(newUser.id);
    setAuthMode("pay");
    setNotice(`Akaunti imeundwa. Lipa ${planInput} kwenda ${PAYMENT_NUMBER} kisha weka muamala.`);
  };

  const handleConfirmPayment = (e) => {
    e.preventDefault();
    if (!txRefInput.trim()) {
      setNotice("Weka namba ya muamala au maelezo ya risiti.");
      return;
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.id === pendingUserId
          ? { ...u, txRef: txRefInput.trim(), status: "pending_approval" }
          : u
      )
    );
    setTxRefInput("");
    setAuthMode("login");
    setNotice("Muamala umetumwa. Admin atawasha akaunti yako hivi punde.");
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const cleanPhone = normalizePhone(phoneInput);

    // Ruhusu kuingia kwa Admin kwa namba 0719181355 (kama hajaweka nenosiri la ziada)
    const found = users.find((u) => normalizePhone(u.phone) === cleanPhone);
    if (!found) {
      setNotice("Akaunti haikupatikana. Sajili kwanza.");
      return;
    }

    const isAdminBypass = found.role === "admin" && !found.password && passwordInput.length > 0;
    if (!isAdminBypass && found.password !== passwordInput) {
      setNotice("Nenosiri si sahihi.");
      return;
    }

    if (found.role !== "admin" && found.status !== "active") {
      setPendingUserId(found.id);
      setAuthMode("pay");
      setNotice(`Akaunti yako bado haijawashwa (${found.status}). Lipa kwenda ${PAYMENT_NUMBER}.`);
      return;
    }

    setSession({
      id: found.id,
      name: found.name,
      phone: found.phone,
      role: found.role,
      plan: found.plan,
    });
    setActiveTab(found.role === "admin" ? "admin" : "log");
    setNotice(`Karibu, ${found.name}!`);
  };

  const handleLogout = () => {
    setSession(null);
    setPasswordInput("");
    setAuthMode("login");
  };

  const toggleUserStatus = (userId) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        return { ...u, status: u.status === "active" ? "suspended" : "active" };
      })
    );
  };

  const handleSaveLog = (entry) => {
    const record = {
      ...entry,
      ownerPhone: session?.phone || "unknown",
      createdAt: new Date().toISOString(),
    };
    setLogs((prev) => [record, ...prev]);
    setActiveTab("history");
    setNotice("Rekodi ya Smart Daily Log imehifadhiwa.");
  };

  const totals = useMemo(() => {
    return logs.reduce(
      (acc, item) => {
        acc.eggs += Number(item.eggs || 0);
        acc.feed += Number(item.feedKg || 0);
        acc.sales += Number(item.salesTzs || 0);
        acc.expense += Number(item.expenseTzs || 0);
        acc.deaths += Number(item.mortality?.qty || 0);
        return acc;
      },
      { eggs: 0, feed: 0, sales: 0, expense: 0, deaths: 0 }
    );
  }, [logs]);

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.brandRow}>
          <img src="/icon-192.png" alt="KukuPro OS" style={styles.logo} />
          <div>
            <h1 style={styles.brandTitle}>KukuPro OS</h1>
            <p style={styles.brandSub}>Usimamizi wa Banda la Kuku</p>
          </div>
        </div>

        <div style={styles.headerActions}>
          {!isInstalled && (
            <button type="button" onClick={handleInstallClick} style={styles.installBtn}>
              Install App
            </button>
          )}
          {session && (
            <button type="button" onClick={handleLogout} style={styles.logoutBtn}>
              Toka
            </button>
          )}
        </div>
      </header>

      {notice && <div style={styles.notice}>{notice}</div>}

      <main style={styles.main}>
        {!session ? (
          <section style={styles.card}>
            <div style={styles.authTabs}>
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                style={{ ...styles.authTab, ...(authMode === "login" ? styles.authTabActive : {}) }}
              >
                Ingia
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                style={{ ...styles.authTab, ...(authMode === "register" ? styles.authTabActive : {}) }}
              >
                Jisajili
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("pay")}
                style={{ ...styles.authTab, ...(authMode === "pay" ? styles.authTabActive : {}) }}
              >
                Malipo
              </button>
            </div>

            {authMode === "login" && (
              <form onSubmit={handleLogin} style={styles.form}>
                <h2 style={styles.h2}>Ingia KukuPro OS</h2>
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="Namba ya simu (mf. 0719181355)"
                  style={styles.input}
                  required
                />
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Nenosiri"
                  style={styles.input}
                  required
                />
                <button type="submit" style={styles.btnPrimary}>
                  Ingia
                </button>
              </form>
            )}

            {authMode === "register" && (
              <form onSubmit={handleRegister} style={styles.form}>
                <h2 style={styles.h2}>Fungua Akaunti ya Mfugaji</h2>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Jina kamili / Shamba"
                  style={styles.input}
                  required
                />
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="Namba ya simu"
                  style={styles.input}
                  required
                />
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Nenosiri (angalau 4)"
                  style={styles.input}
                  required
                />
                <select
                  value={planInput}
                  onChange={(e) => setPlanInput(e.target.value)}
                  style={styles.input}
                >
                  <option value="Mwezi (10,000 TZS)">Mwezi — 10,000 TZS</option>
                  <option value="Mwaka (100,000 TZS)">Mwaka — 100,000 TZS</option>
                </select>
                <button type="submit" style={styles.btnPrimary}>
                  Endelea Kwenye Malipo
                </button>
              </form>
            )}

            {authMode === "pay" && (
              <form onSubmit={handleConfirmPayment} style={styles.form}>
                <h2 style={styles.h2}>Malipo ya Uanachama</h2>
                <p style={styles.muted}>
                  Lipa <strong>{planInput}</strong> kwenda M-Pesa / Mixx by Yas / Airtel Money:{" "}
                  <strong>{PAYMENT_NUMBER}</strong>.
                </p>
                <input
                  type="text"
                  value={txRefInput}
                  onChange={(e) => setTxRefInput(e.target.value)}
                  placeholder="Namba ya muamala (mf. QAB123XYZ)"
                  style={styles.input}
                  required
                />
                <button type="submit" style={styles.btnPrimary}>
                  Thibitisha Muamala
                </button>
              </form>
            )}
          </section>
        ) : (
          <>
            <section style={styles.statsGrid}>
              <Stat label="Mayai" value={totals.eggs} />
              <Stat label="Chakula (Kg)" value={totals.feed} />
              <Stat label="Vifo" value={totals.deaths} />
              <Stat label="Faida (TZS)" value={totals.sales - totals.expense} />
            </section>

            <nav style={styles.nav}>
              <button
                type="button"
                onClick={() => setActiveTab("log")}
                style={{ ...styles.navBtn, ...(activeTab === "log" ? styles.navActive : {}) }}
              >
                Smart Log
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                style={{ ...styles.navBtn, ...(activeTab === "history" ? styles.navActive : {}) }}
              >
                Rekodi ({logs.length})
              </button>
              {session.role === "admin" && (
                <button
                  type="button"
                  onClick={() => setActiveTab("admin")}
                  style={{ ...styles.navBtn, ...(activeTab === "admin" ? styles.navActive : {}) }}
                >
                  Admin ({users.length})
                </button>
              )}
            </nav>

            {activeTab === "log" && (
              <SmartDailyLogAuto
                farmName={`${session.name} — Banda`}
                onSaveLog={handleSaveLog}
              />
            )}

            {activeTab === "history" && (
              <section style={styles.card}>
                <h2 style={styles.h2}>Rekodi Zilizohifadhiwa</h2>
                {logs.length === 0 ? (
                  <p style={styles.muted}>Hakuna rekodi bado.</p>
                ) : (
                  <div style={styles.list}>
                    {logs.map((item) => (
                      <div key={item.id} style={styles.listItem}>
                        <div>
                          <strong>{item.date}</strong> • {item.farmName}
                          <div style={styles.muted}>
                            Kuku: {item.totalBirdsAfter} | Mayai: {item.eggs} | Chakula: {item.feedKg}kg
                            {item.mortality ? ` | Vifo: ${item.mortality.qty} (${item.mortality.ageAtDeath})` : ""}
                          </div>
                        </div>
                        <div style={styles.money}>
                          +{Number(item.salesTzs || 0).toLocaleString()} / -{Number(item.expenseTzs || 0).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === "admin" && session.role === "admin" && (
              <section style={styles.card}>
                <h2 style={styles.h2}>Admin Panel — Watumiaji & Malipo</h2>
                <div style={styles.list}>
                  {users.map((u) => (
                    <div key={u.id} style={styles.listItem}>
                      <div>
                        <strong>{u.name}</strong> ({u.phone}) • <span>{u.role}</span>
                        <div style={styles.muted}>
                          Kifurushi: {u.plan} | Hali: <strong>{u.status}</strong>
                          {u.txRef ? ` | Ref: ${u.txRef}` : ""}
                        </div>
                      </div>
                      {u.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(u.id)}
                          style={styles.smallBtn}
                        >
                          {u.status === "active" ? "Sitisha" : "Washa"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div style={styles.statCard}>
      <div style={styles.muted}>{label}</div>
      <div style={styles.statVal}>{Number(value || 0).toLocaleString()}</div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f0fdf4", color: "#0f172a", fontFamily: "system-ui, sans-serif" },
  header: {
    background: "#166534",
    color: "#fff",
    padding: "14px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  brandRow: { display: "flex", alignItems: "center", gap: 10 },
  logo: { width: 38, height: 38, borderRadius: 10, background: "#fff" },
  brandTitle: { margin: 0, fontSize: 17 },
  brandSub: { margin: 0, fontSize: 11, opacity: 0.9 },
  headerActions: { display: "flex", gap: 8 },
  installBtn: { background: "#fff", color: "#14532d", border: 0, borderRadius: 8, padding: "8px 11px", fontWeight: 700, cursor: "pointer", fontSize: 12 },
  logoutBtn: { background: "#14532d", color: "#fff", border: "1px solid #86efac", borderRadius: 8, padding: "8px 11px", fontWeight: 600, cursor: "pointer", fontSize: 12 },
  notice: { background: "#dcfce7", color: "#14532d", padding: "10px 16px", fontSize: 13, fontWeight: 600 },
  main: { maxWidth: 920, margin: "0 auto", padding: 14, display: "grid", gap: 12 },
  card: { background: "#fff", borderRadius: 14, padding: 14, border: "1px solid #dcfce7", display: "grid", gap: 12 },
  authTabs: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 },
  authTab: { padding: 9, borderRadius: 8, border: "1px solid #cbd5e1", background: "#f8fafc", fontWeight: 600, cursor: "pointer" },
  authTabActive: { background: "#166534", color: "#fff", borderColor: "#166534" },
  form: { display: "grid", gap: 10 },
  h2: { margin: 0, fontSize: 17, color: "#14532d" },
  input: { padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14, width: "100%", boxSizing: "border-box" },
  btnPrimary: { padding: 11, borderRadius: 10, border: 0, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer" },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8 },
  statCard: { background: "#fff", borderRadius: 12, padding: 12, border: "1px solid #dcfce7" },
  statVal: { fontSize: 20, fontWeight: 800, color: "#166534", marginTop: 4 },
  nav: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 },
  navBtn: { padding: 9, borderRadius: 8, border: "1px solid #bbf7d0", background: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 13 },
  navActive: { background: "#166534", color: "#fff", borderColor: "#166534" },
  list: { display: "grid", gap: 8 },
  listItem: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: 10, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" },
  muted: { fontSize: 12, color: "#475569" },
  money: { fontSize: 12, fontWeight: 700, color: "#14532d", whiteSpace: "nowrap" },
  smallBtn: { padding: "7px 10px", borderRadius: 8, border: 0, background: "#166534", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 12 },
};
