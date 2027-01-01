import React, { useEffect, useMemo, useState } from "react";

const MEMBERS_KEY = "kukupro_members_v1";
const ADMIN_PIN_KEY = "kukupro_admin_pin_v1";
const SESSION_KEY = "kukupro_session_v1";
const LANG_KEY = "kukupro_lang_v1";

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

const DEFAULT_VACCINES = [
  { id: "v_newcastle_1", name: "Newcastle (Lasota)", dayOffset: 7, note: "Tone la jicho / maji" },
  { id: "v_gumboro_1", name: "Gumboro (Dozi 1)", dayOffset: 14, note: "Maji ya kunywa" },
  { id: "v_newcastle_2", name: "Newcastle (Dozi 2)", dayOffset: 21, note: "Maji ya kunywa" },
  { id: "v_gumboro_2", name: "Gumboro (Dozi 2)", dayOffset: 28, note: "Maji ya kunywa" },
  { id: "v_fowlpox", name: "Ndui (Fowl Pox)", dayOffset: 42, note: "Sindano ya bawa" },
  { id: "v_deworm", name: "Dawa ya Minyoo", dayOffset: 56, note: "Maji ya kunywa" },
];

const COPY = {
  sw: {
    subtitle: "Jisajili au Ingia kufungua Dashboard",
    login: "Login",
    register: "Jisajili",
    admin: "Admin",
    welcome: "Karibu",
    logout: "Toka",
    tabDashboard: "Smart Log",
    tabFarm: "Banda",
    tabVaccines: "Chanjo",
    tabReports: "Ripoti",
    eggs: "Mayai",
    deaths: "Vifo",
    feed: "Chakula (Kg)",
    manure: "Samadi (Kg)",
    expense: "Gharama",
    sales: "Mauzo",
    profit: "Faida / Hasara",
    survival: "Uendelevu",
    farmSetupTitle: "Usajili wa Shamba / Banda",
    farmNameLabel: "Jina la Shamba / Banda",
    farmNamePh: "mf. Kuku Kienyeji Banda 1",
    startDateLabel: "Tarehe ya kuingiza kuku",
    roosters: "Majogoo",
    hens: "Matetea",
    chicks: "Vifaranga (0-1m)",
    growers: "Miezi 1-3",
    finishers: "Miezi 3-6",
    saveFarm: "Hifadhi Usajili wa Banda",
    farmSaved: "Taarifa za banda zimehifadhiwa!",
    dailyLogTitle: "Smart Daily Log (Kila Siku)",
    dateLabel: "Tarehe",
    deathsSection: "Vifo vya Leo (Kama vipo)",
    treatmentSection: "Matibabu (Hiari)",
    diseasePh: "Ugonjwa (mf. Kuharisha)",
    medPh: "Dawa iliyotumika (mf. ESB3)",
    medCostPh: "Gharama ya dawa (TZS)",
    previewBtn: "Hakiki Kabla ya Kuhifadhi",
    saveLogBtn: "Hifadhi Smart Log",
    cancelBtn: "Rekebisha",
    previewTitle: "Hakiki Taarifa za Leo",
    logSaved: "Smart Log imehifadhiwa!",
    vaccinesTitle: "Ratiba ya Chanjo & Matibabu",
    done: "Done ✓",
    pending: "Inasubiri",
    addVacNamePh: "Jina la chanjo / dawa ya ziada",
    addVacDate: "Tarehe",
    addVacBtn: "Ongeza Chanjo",
    reportsTitle: "Ripoti ya Shamba",
    week: "Wiki (Siku 7)",
    month: "Mwezi (Siku 30)",
    all: "Jumla",
    downloadExcel: "Pakua Excel (CSV)",
    noLogs: "Hakuna rekodi za kila siku bado.",
    paymentTitle: "Maelezo ya Malipo (Uanachama)",
    paymentDesc: "Vifurushi: 10,000 TZS/mwezi au 100,000 TZS/mwaka. Lipa kisha weka namba ya muamala.",
    planMonth: "Mwezi (10,000 TZS)",
    planYear: "Mwaka (100,000 TZS)",
    copy: "Copy",
    copied: "Imenakiliwa",
    phonePh: "Namba ya simu (mf. 0719...)",
    pinPh: "PIN yako",
    createPinPh: "Tengeneza PIN (angalau 4)",
    fullNamePh: "Jina kamili",
    txRefPh: "Namba ya muamala / Kumbukumbu",
    enterDashboard: "Ingia Dashboard",
    submitRegister: "Tuma Usajili",
    openAdmin: "Fungua Admin",
    adminPinPh: "PIN ya Admin",
    memberMgmt: "Usimamizi wa Wanachama",
    noMembers: "Hakuna maombi ya wanachama bado.",
    active: "Active",
    approve: "Approve",
    changeAdminPin: "Badilisha Admin PIN:",
    errFillAuth: "Jaza jina, simu, na PIN (angalau tarakimu 4).",
    errExists: "Namba hii tayari imesajiliwa. Tumia Login.",
    okRegistered: "Usajili umetumwa! Admin akisha-approve utaweza kuingia.",
    errInvalidCreds: "Namba ya simu au PIN si sahihi.",
    errPending: "Akaunti bado ni Pending. Subiri Admin a-approve.",
    errAdminPin: "PIN ya Admin si sahihi.",
  },
  en: {
    subtitle: "Register or Sign in to open Dashboard",
    login: "Login",
    register: "Register",
    admin: "Admin",
    welcome: "Welcome",
    logout: "Logout",
    tabDashboard: "Smart Log",
    tabFarm: "Farm",
    tabVaccines: "Vaccines",
    tabReports: "Reports",
    eggs: "Eggs",
    deaths: "Deaths",
    feed: "Feed (Kg)",
    manure: "Manure (Kg)",
    expense: "Expenses",
    sales: "Sales",
    profit: "Profit / Loss",
    survival: "Sustainability",
    farmSetupTitle: "Farm / Coop Registration",
    farmNameLabel: "Farm / Coop Name",
    farmNamePh: "e.g. Local Chicken Coop 1",
    startDateLabel: "Flock start date",
    roosters: "Roosters",
    hens: "Hens",
    chicks: "Chicks (0-1m)",
    growers: "1-3 Months",
    finishers: "3-6 Months",
    saveFarm: "Save Farm Setup",
    farmSaved: "Farm setup saved!",
    dailyLogTitle: "Smart Daily Log",
    dateLabel: "Date",
    deathsSection: "Deaths Today (Optional)",
    treatmentSection: "Treatment (Optional)",
    diseasePh: "Disease (e.g. Diarrhea)",
    medPh: "Medicine used (e.g. ESB3)",
    medCostPh: "Medicine cost (TZS)",
    previewBtn: "Review Before Saving",
    saveLogBtn: "Save Smart Log",
    cancelBtn: "Edit",
    previewTitle: "Review Today's Entry",
    logSaved: "Smart Log saved!",
    vaccinesTitle: "Vaccines & Treatments",
    done: "Done ✓",
    pending: "Pending",
    addVacNamePh: "Extra vaccine / treatment name",
    addVacDate: "Date",
    addVacBtn: "Add Vaccine",
    reportsTitle: "Farm Report",
    week: "Week (7 Days)",
    month: "Month (30 Days)",
    all: "All Time",
    downloadExcel: "Download Excel (CSV)",
    noLogs: "No daily records yet.",
    paymentTitle: "Payment Details (Membership)",
    paymentDesc: "Plans: 10,000 TZS/month or 100,000 TZS/year. Pay then enter transaction ID.",
    planMonth: "Monthly (10,000 TZS)",
    planYear: "Annual (100,000 TZS)",
    copy: "Copy",
    copied: "Copied",
    phonePh: "Phone number (e.g. 0719...)",
    pinPh: "Your PIN",
    createPinPh: "Create PIN (at least 4 digits)",
    fullNamePh: "Full name",
    txRefPh: "Transaction / Reference ID",
    enterDashboard: "Enter Dashboard",
    submitRegister: "Submit Registration",
    openAdmin: "Unlock Admin",
    adminPinPh: "Admin PIN",
    memberMgmt: "Member Management",
    noMembers: "No membership requests yet.",
    active: "Active",
    approve: "Approve",
    changeAdminPin: "Change Admin PIN:",
    errFillAuth: "Enter full name, phone, and PIN (at least 4 digits).",
    errExists: "This phone number is already registered. Use Login.",
    okRegistered: "Registration sent! You can sign in once Admin approves.",
    errInvalidCreds: "Invalid phone number or PIN.",
    errPending: "Account is still Pending. Wait for Admin approval.",
    errAdminPin: "Invalid Admin PIN.",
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

function addDays(dateStr, days) {
  const d = new Date(dateStr || Date.now());
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function LangSwitch({ lang, onChange }) {
  return (
    <div style={ui.langSwitch}>
      <button type="button" onClick={() => onChange("sw")} style={lang === "sw" ? ui.langActive : ui.langBtn}>
        SW
      </button>
      <button type="button" onClick={() => onChange("en")} style={lang === "en" ? ui.langActive : ui.langBtn}>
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

  const [currentUser, setCurrentUser] = useState(() => readJson(SESSION_KEY, null));
  const isAdmin = currentUser?.role === "admin";
  const [tab, setTab] = useState("dashboard");

  // Auth states
  const [authMode, setAuthMode] = useState("login");
  const [authPhone, setAuthPhone] = useState("");
  const [authPin, setAuthPin] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPlan, setAuthPlan] = useState("Mwezi (10,000 TZS)");
  const [authTxRef, setAuthTxRef] = useState("");
  const [authMsg, setAuthMsg] = useState({ type: "", text: "" });
  const [copiedKey, setCopiedKey] = useState("");

  // Admin states
  const [members, setMembers] = useState(() => readJson(MEMBERS_KEY, []));
  const [adminPin, setAdminPin] = useState(() => {
    try {
      return localStorage.getItem(ADMIN_PIN_KEY) || "0719181355";
    } catch (_) {
      return "0719181355";
    }
  });

  // Per-user data states
  const userId = currentUser?.id || "guest";
  const farmKey = `kukupro_farm_${userId}`;
  const logsKey = `kukupro_smart_logs_${userId}`;
  const vacKey = `kukupro_vaccines_${userId}`;

  const [farm, setFarm] = useState({
    name: "",
    startDate: new Date().toISOString().slice(0, 10),
    roosters: 0,
    hens: 0,
    chicks: 0,
    growers: 0,
    finishers: 0,
  });
  const [logs, setLogs] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [toast, setToast] = useState("");

  // Daily Log form states
  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dRoosters, setDRoosters] = useState("");
  const [dHens, setDHens] = useState("");
  const [dChicks, setDChicks] = useState("");
  const [dGrowers, setDGrowers] = useState("");
  const [dFinishers, setDFinishers] = useState("");
  const [eggs, setEggs] = useState("");
  const [feedKg, setFeedKg] = useState("");
  const [manureKg, setManureKg] = useState("");
  const [expenseTzs, setExpenseTzs] = useState("");
  const [salesTzs, setSalesTzs] = useState("");
  const [disease, setDisease] = useState("");
  const [medicine, setMedicine] = useState("");
  const [medCost, setMedCost] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  // Add extra vaccine
  const [newVacName, setNewVacName] = useState("");
  const [newVacDate, setNewVacDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Report filter
  const [reportFilter, setReportFilter] = useState("all");

  useEffect(() => {
    if (!currentUser) return;
    const savedFarm = readJson(farmKey, {
      name: "",
      startDate: new Date().toISOString().slice(0, 10),
      roosters: 0,
      hens: 0,
      chicks: 0,
      growers: 0,
      finishers: 0,
    });
    setFarm(savedFarm);
    setLogs(readJson(logsKey, []));
    const savedVac = readJson(vacKey, null);
    if (savedVac && Array.isArray(savedVac)) {
      setVaccines(savedVac);
    } else {
      const initial = DEFAULT_VACCINES.map((v) => ({
        ...v,
        dueDate: addDays(savedFarm.startDate, v.dayOffset),
        done: false,
      }));
      setVaccines(initial);
    }
    setTab("dashboard");
  }, [userId]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const handleLangChange = (nextLang) => {
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_KEY, nextLang);
    } catch (_) {}
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(""), 1600);
    } catch (_) {}
  };

  const saveSession = (user) => {
    setCurrentUser(user);
    writeJson(SESSION_KEY, user);
  };

  // Auth handlers
  const handleAuthRegister = (e) => {
    e.preventDefault();
    setAuthMsg({ type: "", text: "" });
    if (!authName.trim() || !authPhone.trim() || authPin.trim().length < 4) {
      setAuthMsg({ type: "error", text: t.errFillAuth });
      return;
    }
    if (members.some((m) => m.phone === authPhone.trim())) {
      setAuthMsg({ type: "error", text: t.errExists });
      return;
    }
    const next = [
      {
        id: `m_${Date.now()}`,
        fullName: authName.trim(),
        phone: authPhone.trim(),
        pin: authPin.trim(),
        plan: authPlan,
        txRef: authTxRef.trim() || "PENDING",
        status: "Pending",
        role: "member",
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...members,
    ];
    setMembers(next);
    writeJson(MEMBERS_KEY, next);
    setAuthName("");
    setAuthPin("");
    setAuthTxRef("");
    setAuthMode("login");
    setAuthMsg({ type: "success", text: t.okRegistered });
  };

  const handleAuthLogin = (e) => {
    e.preventDefault();
    setAuthMsg({ type: "", text: "" });
    const user = members.find(
      (m) => m.phone === authPhone.trim() && (m.pin || "1234") === authPin.trim()
    );
    if (!user) return setAuthMsg({ type: "error", text: t.errInvalidCreds });
    if (user.status !== "Active") return setAuthMsg({ type: "error", text: t.errPending });
    saveSession({ ...user, role: user.role || "member" });
  };

  const handleAdminGateLogin = (e) => {
    e.preventDefault();
    if (authPin.trim() !== adminPin) return setAuthMsg({ type: "error", text: t.errAdminPin });
    saveSession({ id: "admin", fullName: "Admin", phone: adminPin, role: "admin" });
  };

  const toggleApprove = (id) => {
    const next = members.map((m) =>
      m.id === id ? { ...m, status: m.status === "Active" ? "Pending" : "Active" } : m
    );
    setMembers(next);
    writeJson(MEMBERS_KEY, next);
  };

  // Farm setup handler
  const handleSaveFarm = (e) => {
    e.preventDefault();
    const clean = {
      name: farm.name.trim(),
      startDate: farm.startDate,
      roosters: Math.max(0, Number(farm.roosters || 0)),
      hens: Math.max(0, Number(farm.hens || 0)),
      chicks: Math.max(0, Number(farm.chicks || 0)),
      growers: Math.max(0, Number(farm.growers || 0)),
      finishers: Math.max(0, Number(farm.finishers || 0)),
    };
    setFarm(clean);
    writeJson(farmKey, clean);

    const updatedVac = DEFAULT_VACCINES.map((v) => {
      const existing = vaccines.find((x) => x.id === v.id);
      return {
        ...v,
        dueDate: addDays(clean.startDate, v.dayOffset),
        done: existing?.done || false,
      };
    });
    const customVac = vaccines.filter((x) => !DEFAULT_VACCINES.some((d) => d.id === x.id));
    const mergedVac = [...updatedVac, ...customVac];
    setVaccines(mergedVac);
    writeJson(vacKey, mergedVac);
    showToast(t.farmSaved);
  };

  // Daily log save
  const pendingDeaths =
    Number(dRoosters || 0) +
    Number(dHens || 0) +
    Number(dChicks || 0) +
    Number(dGrowers || 0) +
    Number(dFinishers || 0);
  const pendingExpense = Number(expenseTzs || 0) + Number(medCost || 0);
  const pendingSales = Number(salesTzs || 0);

  const handleConfirmSaveLog = () => {
    const entry = {
      id: `log_${userId}_${Date.now()}`,
      date: logDate,
      deaths: pendingDeaths,
      deathBreakdown: {
        roosters: Number(dRoosters || 0),
        hens: Number(dHens || 0),
        chicks: Number(dChicks || 0),
        growers: Number(dGrowers || 0),
        finishers: Number(dFinishers || 0),
      },
      eggs: Number(eggs || 0),
      feedKg: Number(feedKg || 0),
      manureKg: Number(manureKg || 0),
      expenseTzs: pendingExpense,
      salesTzs: pendingSales,
      disease: disease.trim(),
      medicine: medicine.trim(),
      medCost: Number(medCost || 0),
    };
    const nextLogs = [entry, ...logs];
    setLogs(nextLogs);
    writeJson(logsKey, nextLogs);

    setDRoosters("");
    setDHens("");
    setDChicks("");
    setDGrowers("");
    setDFinishers("");
    setEggs("");
    setFeedKg("");
    setManureKg("");
    setExpenseTzs("");
    setSalesTzs("");
    setDisease("");
    setMedicine("");
    setMedCost("");
    setShowPreview(false);
    showToast(t.logSaved);
  };

  // Vaccine handlers
  const toggleVacDone = (id) => {
    const next = vaccines.map((v) => (v.id === id ? { ...v, done: !v.done } : v));
    setVaccines(next);
    writeJson(vacKey, next);
  };

  const handleAddVac = (e) => {
    e.preventDefault();
    if (!newVacName.trim()) return;
    const next = [
      ...vaccines,
      { id: `vc_${Date.now()}`, name: newVacName.trim(), dueDate: newVacDate, note: "Extra", done: false },
    ];
    setVaccines(next);
    writeJson(vacKey, next);
    setNewVacName("");
  };

  // Totals & Reports
  const initialBirds =
    Number(farm.roosters || 0) +
    Number(farm.hens || 0) +
    Number(farm.chicks || 0) +
    Number(farm.growers || 0) +
    Number(farm.finishers || 0);

  const totals = useMemo(() => {
    const eggsT = logs.reduce((s, l) => s + Number(l.eggs || 0), 0);
    const deathsT = logs.reduce((s, l) => s + Number(l.deaths || 0), 0);
    const feedT = logs.reduce((s, l) => s + Number(l.feedKg || 0), 0);
    const manureT = logs.reduce((s, l) => s + Number(l.manureKg || 0), 0);
    const expenseT = logs.reduce((s, l) => s + Number(l.expenseTzs || 0), 0);
    const salesT = logs.reduce((s, l) => s + Number(l.salesTzs || 0), 0);
    const profitT = salesT - expenseT;
    const survival = initialBirds > 0 ? Math.max(0, ((initialBirds - deathsT) / initialBirds) * 100) : 100;
    return { eggsT, deathsT, feedT, manureT, expenseT, salesT, profitT, survival };
  }, [logs, initialBirds]);

  const filteredLogs = useMemo(() => {
    if (reportFilter === "all") return logs;
    const days = reportFilter === "week" ? 7 : 30;
    const cutoff = addDays(new Date().toISOString().slice(0, 10), -days);
    return logs.filter((l) => l.date >= cutoff);
  }, [logs, reportFilter]);

  const downloadCSV = () => {
    const headers = [
      "Date",
      "Deaths",
      "Eggs",
      "Feed(Kg)",
      "Manure(Kg)",
      "Expense(TZS)",
      "Sales(TZS)",
      "Profit(TZS)",
      "Disease",
      "Medicine",
      "MedCost(TZS)",
    ];
    const rows = filteredLogs.map((l) => [
      l.date,
      l.deaths,
      l.eggs,
      l.feedKg,
      l.manureKg,
      l.expenseTzs,
      l.salesTzs,
      l.salesTzs - l.expenseTzs,
      `"${(l.disease || "").replace(/"/g, '""')}"`,
      `"${(l.medicine || "").replace(/"/g, '""')}"`,
      l.medCost || 0,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `KukuPro_Report_${reportFilter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!currentUser) {
    return (
      <div style={ui.authPage}>
        <div style={ui.authBox}>
          <div style={ui.rowBetween}>
            <LangSwitch lang={lang} onChange={handleLangChange} />
            <span style={ui.badge}>Local Storage</span>
          </div>
          <div style={{ textAlign: "center", display: "grid", gap: 4 }}>
            <img src="/icon.svg" alt="KukuPro OS" width={48} height={48} style={{ borderRadius: 12, margin: "0 auto" }} />
            <h1 style={{ margin: 0, fontSize: 22, color: "#14532d" }}>KukuPro OS</h1>
            <div style={ui.muted}>{t.subtitle}</div>
          </div>

          <div style={ui.authTabs}>
            <button onClick={() => { setAuthMode("login"); setAuthMsg({ type: "", text: "" }); }} style={authMode === "login" ? ui.tabActive : ui.tab}>{t.login}</button>
            <button onClick={() => { setAuthMode("register"); setAuthMsg({ type: "", text: "" }); }} style={authMode === "register" ? ui.tabActive : ui.tab}>{t.register}</button>
            <button onClick={() => { setAuthMode("admin"); setAuthMsg({ type: "", text: "" }); }} style={authMode === "admin" ? ui.tabActive : ui.tab}>{t.admin}</button>
          </div>

          {authMsg.text && <div style={authMsg.type === "error" ? ui.errBox : ui.okBox}>{authMsg.text}</div>}

          {authMode === "login" && (
            <form onSubmit={handleAuthLogin} style={ui.stack}>
              <input type="tel" placeholder={t.phonePh} value={authPhone} onChange={(e) => setAuthPhone(e.target.value)} style={ui.input} required />
              <input type="password" placeholder={t.pinPh} value={authPin} onChange={(e) => setAuthPin(e.target.value)} style={ui.input} required />
              <button type="submit" style={ui.btn}>{t.enterDashboard}</button>
            </form>
          )}

          {authMode === "register" && (
            <form onSubmit={handleAuthRegister} style={ui.stack}>
              <div style={ui.payCard}>
                <strong style={{ fontSize: 13, color: "#14532d" }}>{t.paymentTitle}</strong>
                <div style={ui.muted}>{t.paymentDesc}</div>
                {PAYMENT_INFO.map((p) => (
                  <div key={p.id} style={ui.payItem}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#166534" }}>{lang === "en" ? p.labelEn : p.labelSw}</div>
                      <strong style={{ fontSize: 14 }}>{p.value}</strong>
                      <div style={{ fontSize: 10, color: "#475569" }}>{p.holder}</div>
                    </div>
                    <button type="button" onClick={() => handleCopy(p.id, p.value)} style={ui.copyBtn}>
                      {copiedKey === p.id ? t.copied : t.copy}
                    </button>
                  </div>
                ))}
              </div>
              <input placeholder={t.fullNamePh} value={authName} onChange={(e) => setAuthName(e.target.value)} style={ui.input} required />
              <input type="tel" placeholder={t.phonePh} value={authPhone} onChange={(e) => setAuthPhone(e.target.value)} style={ui.input} required />
              <input type="password" placeholder={t.createPinPh} value={authPin} onChange={(e) => setAuthPin(e.target.value)} style={ui.input} required />
              <select value={authPlan} onChange={(e) => setAuthPlan(e.target.value)} style={ui.input}>
                <option value="Mwezi (10,000 TZS)">{t.planMonth}</option>
                <option value="Mwaka (100,000 TZS)">{t.planYear}</option>
              </select>
              <input placeholder={t.txRefPh} value={authTxRef} onChange={(e) => setAuthTxRef(e.target.value)} style={ui.input} />
              <button type="submit" style={ui.btn}>{t.submitRegister}</button>
            </form>
          )}

          {authMode === "admin" && (
            <form onSubmit={handleAdminGateLogin} style={ui.stack}>
              <input type="password" placeholder={t.adminPinPh} value={authPin} onChange={(e) => setAuthPin(e.target.value)} style={ui.input} required />
              <button type="submit" style={ui.btn}>{t.openAdmin}</button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={ui.page}>
      <header style={ui.header}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src="/icon.svg" alt="KukuPro OS" width={36} height={36} style={{ borderRadius: 8 }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>KukuPro OS</div>
            <div style={{ fontSize: 11, opacity: 0.9 }}>
              {t.welcome}, {currentUser.fullName} {farm.name ? `• ${farm.name}` : ""}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <LangSwitch lang={lang} onChange={handleLangChange} />
          <button onClick={() => saveSession(null)} style={ui.topBtn}>{t.logout}</button>
        </div>
      </header>

      <nav style={{ ...ui.nav, gridTemplateColumns: isAdmin ? "repeat(5, 1fr)" : "repeat(4, 1fr)" }}>
        <button onClick={() => setTab("dashboard")} style={tab === "dashboard" ? ui.tabActive : ui.tab}>{t.tabDashboard}</button>
        <button onClick={() => setTab("farm")} style={tab === "farm" ? ui.tabActive : ui.tab}>{t.tabFarm}</button>
        <button onClick={() => setTab("vaccines")} style={tab === "vaccines" ? ui.tabActive : ui.tab}>{t.tabVaccines}</button>
        <button onClick={() => setTab("reports")} style={tab === "reports" ? ui.tabActive : ui.tab}>{t.tabReports}</button>
        {isAdmin && <button onClick={() => setTab("admin")} style={tab === "admin" ? ui.tabActive : ui.tab}>{t.admin}</button>}
      </nav>

      <main style={ui.main}>
        {toast && <div style={ui.okBox}>{toast}</div>}

        {tab === "dashboard" && (
          <>
            <div style={ui.kpiGrid}>
              <div style={ui.kpi}><span>{t.eggs}</span><strong>{totals.eggsT}</strong></div>
              <div style={ui.kpi}><span>{t.deaths}</span><strong style={{ color: "#b91c1c" }}>{totals.deathsT}</strong></div>
              <div style={ui.kpi}><span>{t.feed}</span><strong>{totals.feedT}</strong></div>
              <div style={ui.kpi}><span>{t.sales}</span><strong>{totals.salesT.toLocaleString()}</strong></div>
              <div style={ui.kpi}><span>{t.expense}</span><strong>{totals.expenseT.toLocaleString()}</strong></div>
              <div style={ui.kpi}>
                <span>{t.profit}</span>
                <strong style={{ color: totals.profitT < 0 ? "#b91c1c" : "#15803d" }}>
                  {totals.profitT.toLocaleString()}
                </strong>
              </div>
              <div style={ui.kpi}><span>{t.survival}</span><strong>{totals.survival.toFixed(1)}%</strong></div>
              <div style={ui.kpi}><span>{t.manure}</span><strong>{totals.manureT}</strong></div>
            </div>

            <div style={ui.card}>
              <div style={ui.rowBetween}>
                <h3 style={ui.h3}>{t.dailyLogTitle}</h3>
                <input type="date" value={logDate} onChange={(e) => setLogDate(e.target.value)} style={ui.dateInput} />
              </div>

              <div style={ui.subTitle}>{t.deathsSection}</div>
              <div style={ui.grid3}>
                <div style={ui.field}><label style={ui.label}>{t.roosters}</label><input type="number" min="0" value={dRoosters} onChange={(e) => setDRoosters(e.target.value)} placeholder="0" style={ui.input} /></div>
                <div style={ui.field}><label style={ui.label}>{t.hens}</label><input type="number" min="0" value={dHens} onChange={(e) => setDHens(e.target.value)} placeholder="0" style={ui.input} /></div>
                <div style={ui.field}><label style={ui.label}>{t.chicks}</label><input type="number" min="0" value={dChicks} onChange={(e) => setDChicks(e.target.value)} placeholder="0" style={ui.input} /></div>
                <div style={ui.field}><label style={ui.label}>{t.growers}</label><input type="number" min="0" value={dGrowers} onChange={(e) => setDGrowers(e.target.value)} placeholder="0" style={ui.input} /></div>
                <div style={ui.field}><label style={ui.label}>{t.finishers}</label><input type="number" min="0" value={dFinishers} onChange={(e) => setDFinishers(e.target.value)} placeholder="0" style={ui.input} /></div>
              </div>

              <div style={ui.grid2}>
                <div style={ui.field}><label style={ui.label}>{t.eggs}</label><input type="number" min="0" value={eggs} onChange={(e) => setEggs(e.target.value)} placeholder="0" style={ui.input} /></div>
                <div style={ui.field}><label style={ui.label}>{t.feed}</label><input type="number" min="0" step="0.1" value={feedKg} onChange={(e) => setFeedKg(e.target.value)} placeholder="0" style={ui.input} /></div>
                <div style={ui.field}><label style={ui.label}>{t.manure}</label><input type="number" min="0" step="0.1" value={manureKg} onChange={(e) => setManureKg(e.target.value)} placeholder="0" style={ui.input} /></div>
                <div style={ui.field}><label style={ui.label}>{t.expense} (TZS)</label><input type="number" min="0" value={expenseTzs} onChange={(e) => setExpenseTzs(e.target.value)} placeholder="0" style={ui.input} /></div>
                <div style={ui.field}><label style={ui.label}>{t.sales} (TZS)</label><input type="number" min="0" value={salesTzs} onChange={(e) => setSalesTzs(e.target.value)} placeholder="0" style={ui.input} /></div>
              </div>

              <div style={ui.subTitle}>{t.treatmentSection}</div>
              <div style={ui.grid2}>
                <input placeholder={t.diseasePh} value={disease} onChange={(e) => setDisease(e.target.value)} style={ui.input} />
                <input placeholder={t.medPh} value={medicine} onChange={(e) => setMedicine(e.target.value)} style={ui.input} />
              </div>
              <input type="number" min="0" placeholder={t.medCostPh} value={medCost} onChange={(e) => setMedCost(e.target.value)} style={ui.input} />

              {!showPreview ? (
                <button type="button" onClick={() => setShowPreview(true)} style={ui.btn}>{t.previewBtn}</button>
              ) : (
                <div style={ui.previewBox}>
                  <strong style={{ color: "#14532d" }}>{t.previewTitle} ({logDate})</strong>
                  <div style={{ fontSize: 13 }}>
                    {t.deaths}: <strong>{pendingDeaths}</strong> • {t.eggs}: <strong>{eggs || 0}</strong> • {t.sales}: <strong>{pendingSales.toLocaleString()}</strong> • {t.expense}: <strong>{pendingExpense.toLocaleString()}</strong>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button type="button" onClick={handleConfirmSaveLog} style={{ ...ui.btn, flex: 1 }}>{t.saveLogBtn}</button>
                    <button type="button" onClick={() => setShowPreview(false)} style={ui.ghostBtn}>{t.cancelBtn}</button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {tab === "farm" && (
          <form onSubmit={handleSaveFarm} style={ui.card}>
            <h3 style={ui.h3}>{t.farmSetupTitle}</h3>
            <div style={ui.field}><label style={ui.label}>{t.farmNameLabel}</label><input placeholder={t.farmNamePh} value={farm.name} onChange={(e) => setFarm({ ...farm, name: e.target.value })} style={ui.input} /></div>
            <div style={ui.field}><label style={ui.label}>{t.startDateLabel}</label><input type="date" value={farm.startDate} onChange={(e) => setFarm({ ...farm, startDate: e.target.value })} style={ui.input} /></div>
            <div style={ui.grid2}>
              <div style={ui.field}><label style={ui.label}>{t.roosters}</label><input type="number" min="0" value={farm.roosters} onChange={(e) => setFarm({ ...farm, roosters: e.target.value })} style={ui.input} /></div>
              <div style={ui.field}><label style={ui.label}>{t.hens}</label><input type="number" min="0" value={farm.hens} onChange={(e) => setFarm({ ...farm, hens: e.target.value })} style={ui.input} /></div>
              <div style={ui.field}><label style={ui.label}>{t.chicks}</label><input type="number" min="0" value={farm.chicks} onChange={(e) => setFarm({ ...farm, chicks: e.target.value })} style={ui.input} /></div>
              <div style={ui.field}><label style={ui.label}>{t.growers}</label><input type="number" min="0" value={farm.growers} onChange={(e) => setFarm({ ...farm, growers: e.target.value })} style={ui.input} /></div>
              <div style={ui.field}><label style={ui.label}>{t.finishers}</label><input type="number" min="0" value={farm.finishers} onChange={(e) => setFarm({ ...farm, finishers: e.target.value })} style={ui.input} /></div>
            </div>
            <button type="submit" style={ui.btn}>{t.saveFarm}</button>
          </form>
        )}

        {tab === "vaccines" && (
          <div style={ui.stack}>
            <div style={ui.card}>
              <h3 style={ui.h3}>{t.vaccinesTitle}</h3>
              {vaccines.map((v) => (
                <div key={v.id} style={ui.rowCard}>
                  <div>
                    <strong>{v.name}</strong>
                    <div style={ui.muted}>{v.dueDate} • {v.note}</div>
                  </div>
                  <button onClick={() => toggleVacDone(v.id)} style={v.done ? ui.smallBtn : ui.pendingBtn}>
                    {v.done ? t.done : t.pending}
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddVac} style={ui.card}>
              <div style={ui.grid2}>
                <input placeholder={t.addVacNamePh} value={newVacName} onChange={(e) => setNewVacName(e.target.value)} style={ui.input} required />
                <input type="date" value={newVacDate} onChange={(e) => setNewVacDate(e.target.value)} style={ui.input} required />
              </div>
              <button type="submit" style={ui.btn}>{t.addVacBtn}</button>
            </form>
          </div>
        )}

        {tab === "reports" && (
          <div style={ui.card}>
            <div style={ui.rowBetween}>
              <h3 style={ui.h3}>{t.reportsTitle}</h3>
              <button onClick={downloadCSV} style={ui.smallBtn}>{t.downloadExcel}</button>
            </div>
            <div style={ui.authTabs}>
              <button onClick={() => setReportFilter("week")} style={reportFilter === "week" ? ui.tabActive : ui.tab}>{t.week}</button>
              <button onClick={() => setReportFilter("month")} style={reportFilter === "month" ? ui.tabActive : ui.tab}>{t.month}</button>
              <button onClick={() => setReportFilter("all")} style={reportFilter === "all" ? ui.tabActive : ui.tab}>{t.all}</button>
            </div>
            {filteredLogs.length === 0 ? (
              <p style={ui.muted}>{t.noLogs}</p>
            ) : (
              filteredLogs.map((l) => (
                <div key={l.id} style={ui.rowCard}>
                  <div>
                    <strong>{l.date}</strong> • {t.deaths}: {l.deaths} • {t.eggs}: {l.eggs}
                    <div style={ui.muted}>{t.feed}: {l.feedKg} • {t.manure}: {l.manureKg} {l.medicine ? `• ${l.medicine}` : ""}</div>
                  </div>
                  <div style={{ textAlign: "right", fontSize: 12 }}>
                    <div>{t.sales}: {l.salesTzs.toLocaleString()}</div>
                    <div style={{ color: l.salesTzs - l.expenseTzs < 0 ? "#b91c1c" : "#15803d", fontWeight: 700 }}>
                      {(l.salesTzs - l.expenseTzs).toLocaleString()} TZS
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "admin" && isAdmin && (
          <div style={ui.card}>
            <h3 style={ui.h3}>{t.memberMgmt}</h3>
            {members.length === 0 ? (
              <p style={ui.muted}>{t.noMembers}</p>
            ) : (
              members.map((m) => (
                <div key={m.id} style={ui.rowCard}>
                  <div>
                    <strong>{m.fullName}</strong> ({m.phone})
                    <div style={ui.muted}>{m.plan} • Ref: {m.txRef} • PIN: {m.pin}</div>
                  </div>
                  <button onClick={() => toggleApprove(m.id)} style={m.status === "Active" ? ui.smallBtn : ui.pendingBtn}>
                    {m.status === "Active" ? t.active : t.approve}
                  </button>
                </div>
              ))
            )}
            <div style={ui.field}>
              <label style={ui.label}>{t.changeAdminPin}</label>
              <input value={adminPin} onChange={(e) => { setAdminPin(e.target.value); localStorage.setItem(ADMIN_PIN_KEY, e.target.value); }} style={ui.input} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const ui = {
  authPage: { minHeight: "100vh", background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center", padding: 14, fontFamily: "system-ui, sans-serif" },
  authBox: { width: "100%", maxWidth: 440, background: "#fff", borderRadius: 16, padding: 18, border: "1px solid #bbf7d0", display: "grid", gap: 12 },
  authTabs: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 },
  stack: { display: "grid", gap: 10 },
  badge: { background: "#fef3c7", color: "#92400e", fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 999 },
  langSwitch: { display: "inline-flex", background: "#dcfce7", borderRadius: 8, padding: 2, gap: 2 },
  langBtn: { border: 0, background: "transparent", color: "#14532d", fontWeight: 700, fontSize: 11, padding: "5px 8px", borderRadius: 6, cursor: "pointer" },
  langActive: { border: 0, background: "#14532d", color: "#fff", fontWeight: 700, fontSize: 11, padding: "5px 8px", borderRadius: 6, cursor: "pointer" },
  payCard: { background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: 10, display: "grid", gap: 6 },
  payItem: { background: "#fff", border: "1px solid #dcfce7", borderRadius: 8, padding: "8px 10px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  copyBtn: { padding: "6px 10px", borderRadius: 6, border: 0, background: "#166534", color: "#fff", fontSize: 11, fontWeight: 600, cursor: "pointer" },
  errBox: { background: "#fee2e2", color: "#991b1b", padding: 10, borderRadius: 8, fontSize: 12, fontWeight: 600 },
  okBox: { background: "#dcfce7", color: "#166534", padding: 10, borderRadius: 8, fontSize: 12, fontWeight: 600 },
  page: { minHeight: "100vh", background: "#f0fdf4", fontFamily: "system-ui, sans-serif", color: "#0f172a" },
  header: { background: "#14532d", color: "#fff", padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 },
  topBtn: { background: "#bbf7d0", color: "#14532d", border: 0, borderRadius: 8, padding: "6px 10px", fontWeight: 700, fontSize: 12, cursor: "pointer" },
  nav: { display: "grid", gap: 6, padding: 8, background: "#dcfce7" },
  tab: { padding: "8px 4px", borderRadius: 8, border: 0, background: "#fff", color: "#14532d", fontWeight: 600, cursor: "pointer", fontSize: 11 },
  tabActive: { padding: "8px 4px", borderRadius: 8, border: 0, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 11 },
  main: { maxWidth: 680, margin: "0 auto", padding: 10, display: "grid", gap: 10 },
  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 },
  kpi: { background: "#fff", borderRadius: 10, padding: "8px 10px", border: "1px solid #bbf7d0", display: "grid", gap: 2, fontSize: 11 },
  card: { background: "#fff", borderRadius: 14, padding: 14, border: "1px solid #e5e7eb", display: "grid", gap: 10 },
  h3: { margin: 0, color: "#14532d", fontSize: 16 },
  subTitle: { fontSize: 12, fontWeight: 700, color: "#166534", marginTop: 4 },
  muted: { fontSize: 12, color: "#475569", margin: 0 },
  rowBetween: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 },
  rowCard: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: 10, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 },
  grid3: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 },
  field: { display: "grid", gap: 4, minWidth: 0 },
  label: { fontSize: 11, fontWeight: 600, color: "#334155" },
  input: { width: "100%", boxSizing: "border-box", padding: "9px 10px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13, background: "#fff" },
  dateInput: { padding: "6px 8px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 12 },
  previewBox: { background: "#f0fdf4", border: "1px solid #86efac", borderRadius: 10, padding: 12, display: "grid", gap: 8 },
  btn: { padding: 11, borderRadius: 10, border: 0, background: "#166534", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 13 },
  ghostBtn: { padding: 11, borderRadius: 10, border: "1px solid #cbd5e1", background: "#fff", color: "#334155", fontWeight: 600, cursor: "pointer", fontSize: 13 },
  smallBtn: { padding: "6px 10px", borderRadius: 8, border: 0, background: "#15803d", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 12 },
  pendingBtn: { padding: "6px 10px", borderRadius: 8, border: 0, background: "#d97706", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 12 },
};
