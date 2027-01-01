import React, { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase.js";
import SmartDailyLogAuto from "./components/SmartDailyLogAuto.jsx";

const LOGS_PREFIX = "kukupro_smart_logs_";
const HEALTH_PREFIX = "kukupro_health_";
const MEMBERS_KEY = "kukupro_members_v1";
const ADMIN_PIN_KEY = "kukupro_admin_pin_v1";
const SESSION_KEY = "kukupro_session_v1";
const LANG_KEY = "kukupro_lang_v1";
const SYNC_QUEUE_KEY = "kukupro_sync_queue_v1";

const PAYMENT_INFO = [
  {
    id: "mpesa",
    labelSw: "Lipa kwa M-Pesa",
    labelEn: "Pay via M-Pesa",
    value: "36926979",
    holder: "KukuPro OS",
    noteSw: "Mitandao yote / M-Pesa",
    noteEn: "All networks / M-Pesa",
  },
  {
    id: "airtel",
    labelSw: "Airtel Money / TIPS",
    labelEn: "Airtel Money / TIPS",
    value: "149388858",
    holder: "ISDORY MASALU",
    noteSw: "Simu mitandao yote au benki",
    noteEn: "Mobile networks or bank",
  },
  {
    id: "mixx",
    labelSw: "Mixx by Yas / TIPS",
    labelEn: "Mixx by Yas / TIPS",
    value: "43670663",
    holder: "ISDORY ROBERT MASALU",
    noteSw: "Scan QR au Lipa kwa simu / Benki",
    noteEn: "Scan QR or pay via phone / bank",
  },
  {
    id: "usd",
    labelSw: "USD Account",
    labelEn: "USD Account",
    value: "5528215076246",
    holder: "ISDORY ROBERT MASALU",
    noteSw: "Malipo ya kimataifa (USD)",
    noteEn: "International payments (USD)",
  },
];

const COPY = {
  sw: {
    subtitle: "Jisajili au Ingia kufungua Dashboard",
    login: "Login",
    register: "Jisajili",
    admin: "Admin",
    welcome: "Karibu",
    install: "Install",
    logout: "Toka",
    smartLog: "Smart Log",
    history: "Historia",
    health: "Chanjo & Matibabu",
    eggs: "Mayai",
    sales: "Mauzo",
    expense: "Gharama",
    profit: "Faida",
    birds: "Kuku",
    deaths: "Vifo",
    noLogs: "Hakuna rekodi zilizohifadhiwa kwenye akaunti hii bado.",
    phonePh: "Namba ya simu (mf. 0719...)",
    pinPh: "PIN yako",
    createPinPh: "Tengeneza PIN (angalau 4)",
    fullNamePh: "Jina kamili",
    txRefPh: "Namba ya muamala / Kumbukumbu",
    enterDashboard: "Ingia Dashboard",
    submitRegister: "Tuma Usajili",
    openAdmin: "Fungua Admin",
    adminPinPh: "PIN ya Admin",
    adminLoginTitle: "Ingia Admin",
    memberMgmt: "Usimamizi wa Wanachama",
    close: "Funga",
    noMembers: "Hakuna maombi ya wanachama bado.",
    changeAdminPin: "Badilisha Admin PIN:",
    paymentTitle: "Maelezo ya Malipo (Uanachama)",
    paymentDesc:
      "Vifurushi: 10,000 TZS/mwezi au 100,000 TZS/mwaka. Lipa kisha weka namba ya muamala.",
    planMonth: "Mwezi (10,000 TZS)",
    planYear: "Mwaka (100,000 TZS)",
    copy: "Copy",
    copied: "Imenakiliwa",
    errFillAuth: "Jaza jina, simu, na PIN (angalau tarakimu 4).",
    errExists: "Namba hii tayari imesajiliwa. Tumia Login.",
    okRegistered: "Usajili umetumwa! Admin akisha-approve utaweza kuingia.",
    errInvalidCreds: "Namba ya simu au PIN si sahihi.",
    errPending: "Akaunti bado ni Pending. Subiri Admin a-approve.",
    errAdminPin: "PIN ya Admin si sahihi.",
    active: "Active",
    approve: "Approve",
    cloudOnline: "Firebase Sync",
    cloudOffline: "Offline Backup",
    healthTitle: "Chanjo & Matibabu",
    vaccineType: "Chanjo",
    treatmentType: "Matibabu",
    healthNamePh: "Jina la chanjo au dawa (mf. Newcastle / Tylosin)",
    batchPh: "Kundi / Banda (mf. Kienyeji)",
    nextDateLabel: "Tarehe inayofuata",
    healthNotesPh: "Maelezo / Kipimo (hiari)",
    saveHealth: "Hifadhi Ratiba / Matibabu",
    noHealth: "Hakuna rekodi za chanjo au matibabu bado.",
    done: "Imekamilika",
    pending: "Inasubiri",
  },
  en: {
    subtitle: "Register or Sign in to open Dashboard",
    login: "Login",
    register: "Register",
    admin: "Admin",
    welcome: "Welcome",
    install: "Install",
    logout: "Logout",
    smartLog: "Smart Log",
    history: "History",
    health: "Vaccines & Care",
    eggs: "Eggs",
    sales: "Sales",
    expense: "Expenses",
    profit: "Profit",
    birds: "Birds",
    deaths: "Deaths",
    noLogs: "No records saved for this account yet.",
    phonePh: "Phone number (e.g. 0719...)",
    pinPh: "Your PIN",
    createPinPh: "Create PIN (at least 4 digits)",
    fullNamePh: "Full name",
    txRefPh: "Transaction / Reference ID",
    enterDashboard: "Enter Dashboard",
    submitRegister: "Submit Registration",
    openAdmin: "Unlock Admin",
    adminPinPh: "Admin PIN",
    adminLoginTitle: "Admin Login",
    memberMgmt: "Member Management",
    close: "Lock",
    noMembers: "No membership requests yet.",
    changeAdminPin: "Change Admin PIN:",
    paymentTitle: "Payment Details (Membership)",
    paymentDesc:
      "Plans: 10,000 TZS/month or 100,000 TZS/year. Pay then enter your transaction ID.",
    planMonth: "Monthly (10,000 TZS)",
    planYear: "Annual (100,000 TZS)",
    copy: "Copy",
    copied: "Copied",
    errFillAuth: "Enter full name, phone, and PIN (at least 4 digits).",
    errExists: "This phone number is already registered. Use Login.",
    okRegistered: "Registration sent! You can sign in once Admin approves.",
    errInvalidCreds: "Invalid phone number or PIN.",
    errPending: "Account is still Pending. Wait for Admin approval.",
    errAdminPin: "Invalid Admin PIN.",
    active: "Active",
    approve: "Approve",
    cloudOnline: "Firebase Sync",
    cloudOffline: "Offline Backup",
    healthTitle: "Vaccines & Treatments",
    vaccineType: "Vaccine",
    treatmentType: "Treatment",
    healthNamePh: "Vaccine or medicine name (e.g. Newcastle / Tylosin)",
    batchPh: "Batch / Coop (e.g. Broiler)",
    nextDateLabel: "Next scheduled date",
    healthNotesPh: "Notes / Dosage (optional)",
    saveHealth: "Save Vaccine / Treatment",
    noHealth: "No vaccine or treatment records yet.",
    done: "Done",
    pending: "Pending",
  },
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

function getLogsKeyForUser(userId) {
  return `${LOGS_PREFIX}${userId || "guest"}`;
}

function getHealthKeyForUser(userId) {
  return `${HEALTH_PREFIX}${userId || "guest"}`;
}

function PaymentBox({ lang, t, copiedKey, onCopy }) {
  return (
    <div style={ui.payCard}>
      <div style={ui.payTitle}>{t.paymentTitle}</div>
      <div style={ui.muted}>{t.paymentDesc}</div>
      <div style={ui.payGrid}>
        {PAYMENT_INFO.map((item) => (
          <div key={item.id} style={ui.payItem}>
            <div style={{ display: "grid", gap: 2 }}>
              <span style={ui.payLabel}>
                {lang === "en" ? item.labelEn : item.labelSw}
              </span>
              <strong style={ui.payValue}>{item.value}</strong>
              <span style={ui.payMeta}>
                {item.holder} • {lang === "en" ? item.noteEn : item.noteSw}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onCopy(item.id, item.value)}
              style={ui.copyBtn}
            >
              {copiedKey === item.id ? t.copied : t.copy}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function LangSwitch({ lang, onChange }) {
  return (
    <div style={ui.langSwitch}>
      <button
        type="button"
        onClick={() => onChange("sw")}
        style={lang === "sw" ? ui.langActive : ui.langBtn}
      >
        SW
      </button>
      <button
        type="button"
        onClick={() => onChange("en")}
        style={lang === "en" ? ui.langActive : ui.langBtn}
      >
        EN
      </button>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem(LANG_KEY) === "en" ? "en" : "sw";
    } catch (_) {
      return "sw";
    }
  });
  const t = COPY[lang] || COPY.sw;

  const [tab, setTab] = useState("log");
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");
  const [cloudStatus, setCloudStatus] = useState("offline");

  const [currentUser, setCurrentUser] = useState(() =>
    readJson(SESSION_KEY, null)
  );
  const isAdmin = currentUser?.role === "admin";

  const [authMode, setAuthMode] = useState("login");
  const [authPhone, setAuthPhone] = useState("");
  const [authPin, setAuthPin] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPlan, setAuthPlan] = useState("Mwezi (10,000 TZS)");
  const [authTxRef, setAuthTxRef] = useState("");
  const [authMsg, setAuthMsg] = useState({ type: "", text: "" });

  const [logs, setLogs] = useState([]);
  const [healthRecords, setHealthRecords] = useState([]);
  const [members, setMembers] = useState(() => readJson(MEMBERS_KEY, []));

  // Chanjo & Matibabu form state
  const [healthType, setHealthType] = useState("vaccine");
  const [healthName, setHealthName] = useState("");
  const [healthBatch, setHealthBatch] = useState("");
  const [healthDate, setHealthDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [healthNotes, setHealthNotes] = useState("");

  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminInput, setAdminInput] = useState("");
  const [adminPin, setAdminPin] = useState(() => {
    try {
      return localStorage.getItem(ADMIN_PIN_KEY) || "0719181355";
    } catch (_) {
      return "0719181355";
    }
  });

  const queueOp = (op) => {
    const queue = readJson(SYNC_QUEUE_KEY, []);
    queue.push({ ...op, queuedAt: Date.now() });
    writeJson(SYNC_QUEUE_KEY, queue);
  };

  const flushQueue = async () => {
    if (!db) return;
    const queue = readJson(SYNC_QUEUE_KEY, []);
    if (!queue.length) return;
    const remaining = [];
    for (const op of queue) {
      try {
        if (op.type === "set") {
          await setDoc(doc(db, op.col, op.id), op.data, { merge: true });
        } else if (op.type === "update") {
          await updateDoc(doc(db, op.col, op.id), op.data);
        }
      } catch (_) {
        remaining.push(op);
      }
    }
    writeJson(SYNC_QUEUE_KEY, remaining);
  };

  const loadUserData = async (user) => {
    if (!user) {
      setLogs([]);
      setHealthRecords([]);
      return;
    }
    const logsKey = getLogsKeyForUser(user.id);
    const healthKey = getHealthKeyForUser(user.id);
    setLogs(readJson(logsKey, []));
    setHealthRecords(readJson(healthKey, []));

    if (!db) return;
    try {
      let cloudLogs = [];
      try {
        const snap = await getDocs(
          query(collection(db, "smart_logs"), orderBy("date", "desc"))
        );
        cloudLogs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      } catch (_) {
        const snap = await getDocs(collection(db, "smart_logs"));
        cloudLogs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
      const filteredLogs =
        user.role === "admin"
          ? cloudLogs
          : cloudLogs.filter((item) => item.userId === user.id);
      if (filteredLogs.length > 0) {
        setLogs(filteredLogs);
        writeJson(logsKey, filteredLogs);
      }

      const healthSnap = await getDocs(collection(db, "health_records"));
      const cloudHealth = healthSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      const filteredHealth =
        user.role === "admin"
          ? cloudHealth
          : cloudHealth.filter((item) => item.userId === user.id);
      if (filteredHealth.length > 0) {
        setHealthRecords(filteredHealth);
        writeJson(healthKey, filteredHealth);
      }

      setCloudStatus("online");
    } catch (_) {
      setCloudStatus("offline");
    }
  };

  const loadFromFirebase = async () => {
    if (!db) return;
    try {
      await flushQueue();

      const membersSnap = await getDocs(collection(db, "members"));
      const cloudMembers = membersSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      if (cloudMembers.length) {
        cloudMembers.sort((a, b) =>
          String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
        );
        setMembers(cloudMembers);
        writeJson(MEMBERS_KEY, cloudMembers);
      }

      const pinSnap = await getDoc(doc(db, "config", "admin"));
      if (pinSnap.exists() && pinSnap.data()?.pin) {
        const cloudPin = String(pinSnap.data().pin);
        setAdminPin(cloudPin);
        try {
          localStorage.setItem(ADMIN_PIN_KEY, cloudPin);
        } catch (_) {}
      }

      setCloudStatus("online");
    } catch (_) {
      setCloudStatus("offline");
    }
  };

  useEffect(() => {
    loadFromFirebase();
    const onOnline = () => {
      loadFromFirebase();
      if (currentUser) loadUserData(currentUser);
    };
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    loadUserData(currentUser);
    setTab("log");
    setAdminUnlocked(currentUser?.role === "admin");
  }, [currentUser?.id, currentUser?.role]);

  const handleLangChange = (nextLang) => {
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_KEY, nextLang);
    } catch (_) {}
  };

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

  const saveSession = (user) => {
    setCurrentUser(user);
    writeJson(SESSION_KEY, user);
  };

  const triggerInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const persistMember = async (entry) => {
    const updated = [entry, ...members];
    setMembers(updated);
    writeJson(MEMBERS_KEY, updated);
    try {
      await setDoc(doc(db, "members", entry.id), entry, { merge: true });
      setCloudStatus("online");
    } catch (_) {
      setCloudStatus("offline");
      queueOp({ type: "set", col: "members", id: entry.id, data: entry });
    }
  };

  const handleSavedLog = async (payload) => {
    const ownerId = currentUser?.id || "guest";
    const id = payload.id || `log_${ownerId}_${Date.now()}`;
    const item = { ...payload, id, userId: ownerId };
    const updated = [item, ...logs];
    setLogs(updated);
    writeJson(getLogsKeyForUser(ownerId), updated);
    try {
      await setDoc(doc(db, "smart_logs", id), item, { merge: true });
      setCloudStatus("online");
    } catch (_) {
      setCloudStatus("offline");
      queueOp({ type: "set", col: "smart_logs", id, data: item });
    }
  };

  const handleAddHealth = async (e) => {
    e.preventDefault();
    if (!healthName.trim()) return;
    const ownerId = currentUser?.id || "guest";
    const item = {
      id: `hl_${ownerId}_${Date.now()}`,
      userId: ownerId,
      type: healthType,
      name: healthName.trim(),
      batch: healthBatch.trim() || "General",
      nextDate: healthDate,
      notes: healthNotes.trim(),
      done: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const updated = [item, ...healthRecords];
    setHealthRecords(updated);
    writeJson(getHealthKeyForUser(ownerId), updated);
    setHealthName("");
    setHealthBatch("");
    setHealthNotes("");

    try {
      await setDoc(doc(db, "health_records", item.id), item, { merge: true });
      setCloudStatus("online");
    } catch (_) {
      setCloudStatus("offline");
      queueOp({ type: "set", col: "health_records", id: item.id, data: item });
    }
  };

  const toggleHealthDone = async (id) => {
    const ownerId = currentUser?.id || "guest";
    const target = healthRecords.find((h) => h.id === id);
    const nextDone = !target?.done;
    const updated = healthRecords.map((h) =>
      h.id === id ? { ...h, done: nextDone } : h
    );
    setHealthRecords(updated);
    writeJson(getHealthKeyForUser(ownerId), updated);

    try {
      await updateDoc(doc(db, "health_records", id), { done: nextDone });
      setCloudStatus("online");
    } catch (_) {
      setCloudStatus("offline");
      queueOp({
        type: "update",
        col: "health_records",
        id,
        data: { done: nextDone },
      });
    }
  };

  const handleAuthRegister = async (e) => {
    e.preventDefault();
    setAuthMsg({ type: "", text: "" });

    const cleanName = authName.trim();
    const cleanPhone = authPhone.trim();
    const cleanPin = authPin.trim();

    if (!cleanName || !cleanPhone || cleanPin.length < 4) {
      setAuthMsg({ type: "error", text: t.errFillAuth });
      return;
    }

    if (members.some((m) => m.phone === cleanPhone)) {
      setAuthMsg({ type: "error", text: t.errExists });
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
      role: "member",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    await persistMember(newMember);
    setAuthName("");
    setAuthPin("");
    setAuthTxRef("");
    setAuthMode("login");
    setAuthMsg({ type: "success", text: t.okRegistered });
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
      setAuthMsg({ type: "error", text: t.errInvalidCreds });
      return;
    }
    if (user.status !== "Active") {
      setAuthMsg({ type: "error", text: t.errPending });
      return;
    }

    saveSession({ ...user, role: user.role || "member" });
  };

  const handleAdminGateLogin = (e) => {
    e.preventDefault();
    setAuthMsg({ type: "", text: "" });
    if (authPin.trim() !== adminPin) {
      setAuthMsg({ type: "error", text: t.errAdminPin });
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

  const toggleApprove = async (id) => {
    const target = members.find((m) => m.id === id);
    const nextStatus = target?.status === "Active" ? "Pending" : "Active";
    const updated = members.map((m) =>
      m.id === id ? { ...m, status: nextStatus } : m
    );
    setMembers(updated);
    writeJson(MEMBERS_KEY, updated);
    try {
      await updateDoc(doc(db, "members", id), { status: nextStatus });
      setCloudStatus("online");
    } catch (_) {
      setCloudStatus("offline");
      queueOp({
        type: "update",
        col: "members",
        id,
        data: { status: nextStatus },
      });
    }
  };

  const handleAdminPinChange = async (nextPin) => {
    setAdminPin(nextPin);
    try {
      localStorage.setItem(ADMIN_PIN_KEY, nextPin);
    } catch (_) {}
    try {
      await setDoc(doc(db, "config", "admin"), { pin: nextPin }, { merge: true });
      setCloudStatus("online");
    } catch (_) {
      setCloudStatus("offline");
      queueOp({ type: "set", col: "config", id: "admin", data: { pin: nextPin } });
    }
  };

  if (!currentUser) {
    return (
      <div style={ui.authPage}>
        <div style={ui.authBox}>
          <div style={ui.authTopBar}>
            <LangSwitch lang={lang} onChange={handleLangChange} />
            <span style={cloudStatus === "online" ? ui.badgeOn : ui.badgeOff}>
              {cloudStatus === "online" ? t.cloudOnline : t.cloudOffline}
            </span>
          </div>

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
            <div style={ui.muted}>{t.subtitle}</div>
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
              {t.login}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthMsg({ type: "", text: "" });
              }}
              style={authMode === "register" ? ui.tabActive : ui.tab}
            >
              {t.register}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("admin");
                setAuthMsg({ type: "", text: "" });
              }}
              style={authMode === "admin" ? ui.tabActive : ui.tab}
            >
              {t.admin}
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
                placeholder={t.phonePh}
                value={authPhone}
                onChange={(e) => setAuthPhone(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="password"
                placeholder={t.pinPh}
                value={authPin}
                onChange={(e) => setAuthPin(e.target.value)}
                style={ui.input}
                required
              />
              <button type="submit" style={ui.btn}>
                {t.enterDashboard}
              </button>
            </form>
          )}

          {authMode === "register" && (
            <form
              onSubmit={handleAuthRegister}
              style={{ display: "grid", gap: 10 }}
            >
              <PaymentBox
                lang={lang}
                t={t}
                copiedKey={copiedKey}
                onCopy={handleCopy}
              />
              <input
                placeholder={t.fullNamePh}
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="tel"
                placeholder={t.phonePh}
                value={authPhone}
                onChange={(e) => setAuthPhone(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="password"
                placeholder={t.createPinPh}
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
                <option value="Mwezi (10,000 TZS)">{t.planMonth}</option>
                <option value="Mwaka (100,000 TZS)">{t.planYear}</option>
              </select>
              <input
                placeholder={t.txRefPh}
                value={authTxRef}
                onChange={(e) => setAuthTxRef(e.target.value)}
                style={ui.input}
              />
              <button type="submit" style={ui.btn}>
                {t.submitRegister}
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
                placeholder={t.adminPinPh}
                value={authPin}
                onChange={(e) => setAuthPin(e.target.value)}
                style={ui.input}
                required
              />
              <button type="submit" style={ui.btn}>
                {t.openAdmin}
              </button>
            </form>
          )}

          {!installed && deferredPrompt && (
            <button type="button" onClick={triggerInstall} style={ui.installWide}>
              {t.install} KukuPro OS
            </button>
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
            <div style={ui.sub}>
              {t.welcome}, {currentUser.fullName} •{" "}
              {cloudStatus === "online" ? t.cloudOnline : t.cloudOffline}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <LangSwitch lang={lang} onChange={handleLangChange} />
          {!installed && deferredPrompt && (
            <button onClick={triggerInstall} style={ui.installBtn}>
              {t.install}
            </button>
          )}
          <button
            onClick={() => {
              setAdminUnlocked(false);
              saveSession(null);
            }}
            style={ui.installBtn}
          >
            {t.logout}
          </button>
        </div>
      </header>

      <nav
        style={{
          ...ui.nav,
          gridTemplateColumns: isAdmin ? "repeat(4, 1fr)" : "repeat(3, 1fr)",
        }}
      >
        <button
          onClick={() => setTab("log")}
          style={tab === "log" ? ui.tabActive : ui.tab}
        >
          {t.smartLog}
        </button>
        <button
          onClick={() => setTab("history")}
          style={tab === "history" ? ui.tabActive : ui.tab}
        >
          {t.history} ({logs.length})
        </button>
        <button
          onClick={() => setTab("health")}
          style={tab === "health" ? ui.tabActive : ui.tab}
        >
          {t.health} ({healthRecords.length})
        </button>
        {isAdmin && (
          <button
            onClick={() => setTab("admin")}
            style={tab === "admin" ? ui.tabActive : ui.tab}
          >
            {t.admin}
          </button>
        )}
      </nav>

      <main style={ui.main}>
        {tab === "log" && (
          <>
            <div style={ui.kpiGrid}>
              <div style={ui.kpi}>
                <span>{t.eggs}</span>
                <strong>{totalEggs}</strong>
              </div>
              <div style={ui.kpi}>
                <span>{t.sales}</span>
                <strong>{totalSales.toLocaleString()}</strong>
              </div>
              <div style={ui.kpi}>
                <span>{t.expense}</span>
                <strong>{totalExpense.toLocaleString()}</strong>
              </div>
            </div>
            <SmartDailyLogAuto
              key={currentUser.id}
              userId={currentUser.id}
              onSaveLog={handleSavedLog}
              lang={lang}
            />
          </>
        )}

        {tab === "history" && (
          <div style={ui.card}>
            <h3 style={ui.h3}>{t.history}</h3>
            {logs.length === 0 ? (
              <p style={ui.muted}>{t.noLogs}</p>
            ) : (
              logs.map((l) => (
                <div key={l.id} style={ui.rowCard}>
                  <div>
                    <strong>{l.date}</strong> • {t.birds}: {l.totalBirdsAfter}
                    {l.mortality && (
                      <div style={ui.warn}>
                        {t.deaths}: {l.mortality.qty} ({l.mortality.batchName} —{" "}
                        {l.mortality.ageAtDeath})
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: "right", fontSize: 12 }}>
                    <div>
                      {t.eggs}: {l.eggs}
                    </div>
                    <div>
                      {t.profit}:{" "}
                      {(l.salesTzs - l.expenseTzs).toLocaleString()} TZS
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "health" && (
          <div style={{ display: "grid", gap: 12 }}>
            <form onSubmit={handleAddHealth} style={ui.card}>
              <h3 style={ui.h3}>{t.healthTitle}</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <select
                  value={healthType}
                  onChange={(e) => setHealthType(e.target.value)}
                  style={ui.input}
                >
                  <option value="vaccine">{t.vaccineType}</option>
                  <option value="treatment">{t.treatmentType}</option>
                </select>
                <input
                  type="date"
                  value={healthDate}
                  onChange={(e) => setHealthDate(e.target.value)}
                  style={ui.input}
                  required
                />
              </div>
              <input
                placeholder={t.healthNamePh}
                value={healthName}
                onChange={(e) => setHealthName(e.target.value)}
                style={ui.input}
                required
              />
              <input
                placeholder={t.batchPh}
                value={healthBatch}
                onChange={(e) => setHealthBatch(e.target.value)}
                style={ui.input}
              />
              <input
                placeholder={t.healthNotesPh}
                value={healthNotes}
                onChange={(e) => setHealthNotes(e.target.value)}
                style={ui.input}
              />
              <button type="submit" style={ui.btn}>
                {t.saveHealth}
              </button>
            </form>

            <div style={ui.card}>
              {healthRecords.length === 0 ? (
                <p style={ui.muted}>{t.noHealth}</p>
              ) : (
                healthRecords.map((h) => (
                  <div key={h.id} style={ui.rowCard}>
                    <div>
                      <strong>{h.name}</strong> •{" "}
                      <span style={ui.muted}>
                        {h.type === "vaccine" ? t.vaccineType : t.treatmentType}
                      </span>
                      <div style={ui.muted}>
                        {h.batch} • {t.nextDateLabel}: {h.nextDate}
                      </div>
                      {h.notes && <div style={ui.muted}>{h.notes}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleHealthDone(h.id)}
                      style={h.done ? ui.smallBtn : ui.pendingBtn}
                    >
                      {h.done ? t.done : t.pending}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === "admin" && isAdmin && (
          <div style={ui.card}>
            {!adminUnlocked ? (
              <>
                <h3 style={ui.h3}>{t.adminLoginTitle}</h3>
                <input
                  type="password"
                  placeholder={t.adminPinPh}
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
                  {t.openAdmin}
                </button>
              </>
            ) : (
              <>
                <div style={ui.rowBetween}>
                  <h3 style={ui.h3}>{t.memberMgmt}</h3>
                  <button
                    onClick={() => setAdminUnlocked(false)}
                    style={ui.smallBtn}
                  >
                    {t.close}
                  </button>
                </div>
                {members.length === 0 ? (
                  <p style={ui.muted}>{t.noMembers}</p>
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
                        {m.status === "Active" ? t.active : t.approve}
                      </button>
                    </div>
                  ))
                )}
                <div style={{ marginTop: 10 }}>
                  <label style={ui.muted}>{t.changeAdminPin}</label>
                  <input
                    value={adminPin}
                    onChange={(e) => handleAdminPinChange(e.target.value)}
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
  authTopBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  badgeOn: {
    background: "#dcfce7",
    color: "#166534",
    fontSize: 11,
    fontWeight: 700,
    padding: "4px 8px",
    borderRadius: 999,
  },
  badgeOff: {
    background: "#fef3c7",
    color: "#92400e",
    fontSize: 11,
    fontWeight: 700,
    padding: "4px 8px",
    borderRadius: 999,
  },
  langSwitch: {
    display: "inline-flex",
    background: "#dcfce7",
    borderRadius: 8,
    padding: 2,
    gap: 2,
  },
  langBtn: {
    border: 0,
    background: "transparent",
    color: "#14532d",
    fontWeight: 700,
    fontSize: 11,
    padding: "5px 8px",
    borderRadius: 6,
    cursor: "pointer",
  },
  langActive: {
    border: 0,
    background: "#14532d",
    color: "#fff",
    fontWeight: 700,
    fontSize: 11,
    padding: "5px 8px",
    borderRadius: 6,
    cursor: "pointer",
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
  installWide: {
    padding: 10,
    borderRadius: 10,
    border: "1px solid #bbf7d0",
    background: "#dcfce7",
    color: "#14532d",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 13,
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
    gap: 8,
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
  pendingBtn: {
    padding: "6px 10px",
    borderRadius: 8,
    border: 0,
    background: "#d97706",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: 12,
  },
};
