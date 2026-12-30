import React, { useEffect, useMemo, useState } from "react";
import SmartDailyLogAuto from "./components/SmartDailyLogAuto.jsx";

const USERS_KEY = "kukupro_users_v3";
const SESSION_KEY = "kukupro_session_v3";
const FARMS_KEY = "kukupro_farms_v3";
const ADMIN_PIN_KEY = "kukupro_admin_pin_v1";

const TEXT = {
  sw: {
    offlineBadge: "Hifadhi ya Simu (Offline)",
    installBtn: "Sakinisha App",
    title: "KukuPro OS",
    subtitle: "Usimamizi wa Banda la Kuku • Usajili & Uanachama",
    loginTab: "Ingia",
    signupTab: "Jisajili",
    phoneLabel: "Namba ya Simu",
    phonePlaceholder: "0712 345 678",
    passLabel: "Nenosiri",
    loginCta: "Ingia Kwenye Mfumo",
    farmSection: "Usajili Mpya wa Banda",
    farmNamePlaceholder: "Jina la banda (mf. Banda Na. 1)",
    farmLocPlaceholder: "Eneo / Wilaya / Mkoa",
    birdTypePlaceholder: "Aina ya kuku (mf. Layers)",
    birdCountPlaceholder: "Idadi ya kuku",
    signupCta: "Kamilisha Usajili",
  },
  en: {
    offlineBadge: "Offline Storage",
    installBtn: "Install App",
    title: "KukuPro OS",
    subtitle: "Poultry Barn Management • Registration & Membership",
    loginTab: "Login",
    signupTab: "Sign Up",
    phoneLabel: "Phone Number",
    phonePlaceholder: "0712 345 678",
    passLabel: "Password",
    loginCta: "Sign In to System",
    farmSection: "New Barn Registration",
    farmNamePlaceholder: "Barn name (e.g. Barn No. 1)",
    farmLocPlaceholder: "Area / District / Region",
    birdTypePlaceholder: "Bird type (e.g. Layers)",
    birdCountPlaceholder: "Bird count",
    signupCta: "Complete Registration",
  },
};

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
  const [lang, setLang] = useState("sw");
  const t = TEXT[lang];

  const [users, setUsers] = useState(() => loadJson(USERS_KEY, []));
  const [sessionUserId, setSessionUserId] = useState(() => loadJson(SESSION_KEY, null));
  const [farms, setFarms] = useState(() => loadJson(FARMS_KEY, []));

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) || null,
    [users, sessionUserId]
  );

  const userFarms = useMemo(
    () => farms.filter((f) => f.ownerId === currentUser?.id),
    [farms, currentUser]
  );

  const [activeFarmId, setActiveFarmId] = useState("");
  useEffect(() => {
    if (!currentUser) return setActiveFarmId("");
    if (userFarms.length === 0) return setActiveFarmId("");
    if (!userFarms.some((f) => f.id === activeFarmId)) setActiveFarmId(userFarms[0].id);
  }, [currentUser, userFarms, activeFarmId]);

  const activeFarm = useMemo(
    () => userFarms.find((f) => f.id === activeFarmId) || null,
    [userFarms, activeFarmId]
  );

  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState("Mwezi (10,000 TZS)");
  const [txRef, setTxRef] = useState("");
  const [signupFarmName, setSignupFarmName] = useState("");
  const [signupLocation, setSignupLocation] = useState("");
  const [signupBirdType, setSignupBirdType] = useState("");
  const [signupBirdCount, setSignupBirdCount] = useState(0);
  const [signupEntryDate, setSignupEntryDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );

  const [tab, setTab] = useState("log");
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  const logsKey = activeFarm ? `kukupro_logs_${activeFarm.id}_v1` : "kukupro_logs_empty";
  const [logs, setLogs] = useState([]);
  useEffect(() => {
    setLogs(activeFarm ? loadJson(logsKey, []) : []);
  }, [activeFarm?.id, logsKey]);

  const [adminPin, setAdminPin] = useState(() => loadJson(ADMIN_PIN_KEY, "0719181355"));
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState("");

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

  const handleSignup = (e) => {
    e.preventDefault();
    setAuthError("");
    const cleanPhone = phone.trim();
    if (!fullName.trim() || !cleanPhone || password.length < 4) {
      setAuthError("Jaza jina, namba ya simu, na nenosiri (angalau herufi 4).");
      return;
    }
    if (!signupFarmName.trim() || !signupLocation.trim()) {
      setAuthError("Jaza jina la banda na eneo.");
      return;
    }
    if (users.some((u) => u.phone === cleanPhone)) {
      setAuthError("Namba hii tayari imesajiliwa.");
      return;
    }

    const userId = `u_${Date.now()}`;
    const farmId = `farm_${Date.now()}`;
    const newUser = {
      id: userId,
      fullName: fullName.trim(),
      phone: cleanPhone,
      password,
      plan,
      txRef: txRef.trim() || "PENDING",
      status: "Pending",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const newFarm = {
      id: farmId,
      ownerId: userId,
      name: signupFarmName.trim(),
      location: signupLocation.trim(),
      birdType: signupBirdType.trim() || "Kuku",
    };

    const qty = Number(signupBirdCount || 0);
    saveJson(
      `kukupro_batches_${farmId}_v1`,
      qty > 0
        ? [{ id: `b_${Date.now()}`, name: newFarm.birdType, count: qty, registeredAt: signupEntryDate }]
        : []
    );

    const nextUsers = [newUser, ...users];
    const nextFarms = [newFarm, ...farms];
    setUsers(nextUsers);
    setFarms(nextFarms);
    saveJson(USERS_KEY, nextUsers);
    saveJson(FARMS_KEY, nextFarms);
    setSessionUserId(userId);
    saveJson(SESSION_KEY, userId);
    setActiveFarmId(farmId);
  };

  const setUserStatus = (id, status) => {
    const next = users.map((u) => (u.id === id ? { ...u, status } : u));
    setUsers(next);
    saveJson(USERS_KEY, next);
  };

  if (!currentUser) {
    return (
      <div style={ui.classicWrap}>
        <div style={ui.classicCard}>
          <div style={ui.badgeRow}>
            <span style={ui.offlinePill}>{t.offlineBadge}</span>
            <button
              type="button"
              onClick={triggerInstall}
              disabled={!deferredPrompt || installed}
              style={ui.installPill}
            >
              {installed ? "Installed" : t.installBtn}
            </button>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "sw" ? "en" : "sw"))}
              style={ui.langPill}
            >
              {lang === "sw" ? "EN" : "SW"}
            </button>
          </div>

          <div style={{ textAlign: "center" }}>
            <h1 style={ui.classicTitle}>{t.title}</h1>
            <p style={ui.classicSub}>{t.subtitle}</p>
          </div>

          <div style={ui.classicSwitch}>
            <button
              type="button"
              onClick={() => { setAuthMode("login"); setAuthError(""); }}
              style={authMode === "login" ? ui.classicTabActive : ui.classicTab}
            >
              {t.loginTab}
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode("signup"); setAuthError(""); }}
              style={authMode === "signup" ? ui.classicTabActive : ui.classicTab}
            >
              {t.signupTab}
            </button>
          </div>

          {authError && <div style={ui.errorBox}>{authError}</div>}

          {authMode === "login" ? (
            <form onSubmit={handleLogin} style={ui.stack}>
              <label style={ui.fieldLabel}>
                {t.phoneLabel}
                <input
                  placeholder={t.phonePlaceholder}
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  style={ui.classicInput}
                  required
                />
              </label>
              <label style={ui.fieldLabel}>
                {t.passLabel}
                <input
                  type="password"
                  placeholder="••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  style={ui.classicInput}
                  required
                />
              </label>
              <button type="submit" style={ui.classicCta}>{t.loginCta}</button>
            </form>
          ) : (
            <form onSubmit={handleSignup} style={ui.stack}>
              <input placeholder="Jina kamili" value={fullName} onChange={(e) => setFullName(e.target.value)} style={ui.classicInput} required />
              <input placeholder={t.phonePlaceholder} value={phone} onChange={(e) => setPhone(e.target.value)} style={ui.classicInput} required />
              <input type="password" placeholder="Nenosiri" value={password} onChange={(e) => setPassword(e.target.value)} style={ui.classicInput} required />

              <div style={ui.sectionLabel}>{t.farmSection}</div>
              <input placeholder={t.farmNamePlaceholder} value={signupFarmName} onChange={(e) => setSignupFarmName(e.target.value)} style={ui.classicInput} required />
              <input placeholder={t.farmLocPlaceholder} value={signupLocation} onChange={(e) => setSignupLocation(e.target.value)} style={ui.classicInput} required />
              <div style={ui.row2}>
                <input placeholder={t.birdTypePlaceholder} value={signupBirdType} onChange={(e) => setSignupBirdType(e.target.value)} style={ui.classicInput} />
                <input type="number" min="0" placeholder={t.birdCountPlaceholder} value={signupBirdCount} onChange={(e) => setSignupBirdCount(e.target.value)} style={ui.classicInput} />
              </div>
              <input type="date" value={signupEntryDate} onChange={(e) => setSignupEntryDate(e.target.value)} style={ui.classicInput} />

              <select value={plan} onChange={(e) => setPlan(e.target.value)} style={ui.classicInput}>
                <option>Mwezi (10,000 TZS)</option>
                <option>Mwaka (100,000 TZS)</option>
              </select>
              <input placeholder="Namba ya muamala (0719181355)" value={txRef} onChange={(e) => setTxRef(e.target.value)} style={ui.classicInput} />
              <button type="submit" style={ui.classicCta}>{t.signupCta}</button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={ui.appPage}>
      <header style={ui.appHeader}>
        <div>
          <strong style={{ fontSize: 17 }}>KukuPro OS</strong>
          <div style={{ fontSize: 12, opacity: 0.9 }}>
            {activeFarm ? `${activeFarm.name} • ${activeFarm.location}` : "Banda"} • {currentUser.status}
          </div>
        </div>
        <button
          type="button"
          onClick={() => { setSessionUserId(null); saveJson(SESSION_KEY, null); }}
          style={ui.exitBtn}
        >
          Toka
        </button>
      </header>

      <nav style={ui.appNav}>
        <button onClick={() => setTab("log")} style={tab === "log" ? ui.navActive : ui.navBtn}>Smart Log</button>
        <button onClick={() => setTab("history")} style={tab === "history" ? ui.navActive : ui.navBtn}>Historia ({logs.length})</button>
        <button onClick={() => setTab("admin")} style={tab === "admin" ? ui.navActive : ui.navBtn}>Admin</button>
      </nav>

      <main style={ui.appMain}>
        {tab === "log" && activeFarm && (
          <SmartDailyLogAuto
            farmId={activeFarm.id}
            farmName={`${activeFarm.name} — ${activeFarm.location}`}
            onSaveLog={(payload) => {
              const next = [payload, ...logs];
              setLogs(next);
              saveJson(logsKey, next);
            }}
          />
        )}

        {tab === "history" && (
          <div style={ui.panelCard}>
            {logs.length === 0 ? (
              <div style={{ fontSize: 13, color: "#475569" }}>Hakuna rekodi bado.</div>
            ) : (
              logs.map((l) => (
                <div key={l.id} style={ui.historyRow}>
                  <strong>{l.date}</strong> • Kuku: {l.totalBirdsAfter} • Mayai: {l.eggs}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "admin" && (
          <div style={ui.panelCard}>
            {!adminUnlocked ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (adminPinInput === adminPin) setAdminUnlocked(true);
                }}
                style={ui.stack}
              >
                <input
                  type="password"
                  placeholder="Admin PIN"
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value)}
                  style={ui.classicInput}
                />
                <button type="submit" style={ui.classicCta}>Fungua Admin</button>
              </form>
            ) : (
              <div style={ui.stack}>
                {users.map((u) => (
                  <div key={u.id} style={ui.historyRow}>
                    <div>
                      <strong>{u.fullName}</strong> ({u.phone}) • {u.plan} • {u.status}
                    </div>
                    <button onClick={() => setUserStatus(u.id, "Active")} style={ui.approveBtn}>
                      Approve
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const ui = {
  classicWrap: { minHeight: "100vh", background: "#eaf7ee", display: "grid", placeItems: "center", padding: 16, fontFamily: "system-ui, sans-serif" },
  classicCard: { width: "100%", maxWidth: 380, background: "#fff", borderRadius: 20, padding: 22, boxShadow: "0 12px 30px rgba(20,83,45,0.08)", display: "grid", gap: 12 },
  badgeRow: { display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" },
  offlinePill: { background: "#dcfce7", color: "#14532d", padding: "8px 12px", borderRadius: 10, fontSize: 12, fontWeight: 600 },
  installPill: { background: "#e5e7eb", color: "#111827", border: 0, padding: "8px 12px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer" },
  langPill: { background: "#e5e7eb", color: "#111827", border: 0, padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer" },
  classicTitle: { margin: 0, fontSize: 26, color: "#14532d", fontWeight: 800 },
  classicSub: { margin: "6px 0 0", fontSize: 13, color: "#475569", lineHeight: 1.4 },
  classicSwitch: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 4 },
  classicTab: { padding: 11, borderRadius: 10, border: 0, background: "#e5e7eb", color: "#111827", fontWeight: 700, cursor: "pointer" },
  classicTabActive: { padding: 11, borderRadius: 10, border: 0, background: "#1b4332", color: "#fff", fontWeight: 700, cursor: "pointer" },
  fieldLabel: { display: "grid", gap: 6, fontSize: 13, fontWeight: 600, color: "#1f2937" },
  sectionLabel: { fontSize: 12, fontWeight: 700, color: "#14532d", marginTop: 4 },
  classicInput: { padding: "12px 13px", borderRadius: 10, border: "1px solid #d1d5db", fontSize: 14, width: "100%", boxSizing: "border-box" },
  classicCta: { padding: 13, borderRadius: 10, border: 0, background: "#1b4332", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer", marginTop: 4 },
  errorBox: { background: "#fef2f2", color: "#991b1b", padding: 10, borderRadius: 10, fontSize: 12 },
  stack: { display: "grid", gap: 10 },
  row2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 },
  appPage: { minHeight: "100vh", background: "#eaf7ee", fontFamily: "system-ui, sans-serif" },
  appHeader: { background: "#1b4332", color: "#fff", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  exitBtn: { background: "#2d6a4f", color: "#fff", border: 0, borderRadius: 8, padding: "7px 12px", fontWeight: 600, cursor: "pointer" },
  appNav: { display: "flex", gap: 8, padding: 10, background: "#dcfce7" },
  navBtn: { padding: "8px 12px", borderRadius: 8, border: 0, background: "#fff", color: "#14532d", fontWeight: 600, cursor: "pointer" },
  navActive: { padding: "8px 12px", borderRadius: 8, border: 0, background: "#1b4332", color: "#fff", fontWeight: 700, cursor: "pointer" },
  appMain: { maxWidth: 680, margin: "0 auto", padding: 12 },
  panelCard: { background: "#fff", borderRadius: 14, padding: 14, display: "grid", gap: 8 },
  historyRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: 10, borderRadius: 10, background: "#f8fafc", fontSize: 13 },
  approveBtn: { background: "#1b4332", color: "#fff", border: 0, borderRadius: 8, padding: "6px 10px", fontWeight: 700, cursor: "pointer" },
};
