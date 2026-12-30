```react
import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  LayoutDashboard,
  ClipboardPlus,
  FileBarChart2,
  Settings,
  LogOut,
  Bird,
  Egg,
  Skull,
  Wheat,
  Wallet,
  TrendingUp,
  Leaf,
  Mic,
  Camera,
  Download,
  Printer,
  CheckCircle2,
  CreditCard,
  Globe,
  ShieldCheck,
  MapPin,
  Plus,
  Trash2,
  Menu,
  X,
  ArrowRight,
  AlertCircle,
  Sparkles
} from "lucide-react";

/**
 * Poultry Farm Management OS - Complete Single-File React Application
 * Languages: Swahili (SW) & English (EN)
 * Palette: Forest Green (#14532d), White, Gold/Earth (#d97706 / #b45309)
 * Storage: Offline-First via localStorage
 */

const STORAGE_KEY = "poultry_farm_os_pro_v2";

// Translation dictionary (Bilingual SW / EN)
const DICT = {
  sw: {
    appName: "KukuPro OS",
    tagline: "Mfumo wa Kisasa wa Kusimamia Banda la Kuku",
    login: "Ingia",
    register: "Jisajili",
    demoMode: "Jaribu Demo Mode",
    emailOrPhone: "Barua pepe au Namba ya Simu",
    password: "Nenosiri",
    fullName: "Jina Kamili",
    alreadyHaveAccount: "Tayari una akaunti? Ingia",
    needAccount: "Huna akaunti? Jisajili",
    farmSetup: "Usajili wa Shamba",
    farmName: "Jina la Shamba",
    location: "Mahali (mf. Kongwa, Dodoma)",
    initialFlock: "Idadi ya Awali ya Kuku kwa Umri",
    saveFarm: "Hifadhi na Anza",
    plans: "Chagua Kifurushi cha Usajili",
    planFree: "Msingi (Bure / Demo)",
    planPro: "Mfugaji Pro",
    planBiz: "Biashara",
    perMonth: "/mwezi",
    payWith: "Lipia kwa Simu",
    continue: "Endelea",
    dashboard: "Dashibodi",
    dailyLog: "Smart Daily Log",
    reports: "Ripoti",
    settings: "Mipangilio",
    logout: "Toka",
    totalBirds: "Jumla ya Kuku",
    eggsCollected: "Mayai Jumla",
    mortality: "Vifo Jumla",
    feedUsed: "Chakula (Kg)",
    totalCost: "Gharama (TZS)",
    totalSales: "Mauzo (TZS)",
    netProfit: "Faida / Hasara",
    sustainability: "Alama ya Uendelevu",
    flockBreakdown: "Mgawanyo wa Kuku kwa Umri",
    budgetChart: "Bajeti: Mapato vs Matumizi",
    eggsTrend: "Mwenendo wa Mayai na Vifo",
    date: "Tarehe",
    deathsByAge: "Vifo kwa Kila Kundi la Umri",
    eggsCount: "Mayai Yaliyookotwa",
    feedKg: "Chakula (Kg)",
    treatment: "Chanjo / Matibabu",
    medicine: "Jina la Dawa",
    costTzs: "Gharama (TZS)",
    fertilizerKg: "Mbolea Iliyokusanywa (Kg)",
    incubatedEggs: "Mayai Yaliyoingizwa Kuatamiwa",
    hatchedChicks: "Vifaranga Walioanguliwa",
    salesBreakdown: "Mauzo ya Siku (TZS)",
    salesEggs: "Mauzo ya Mayai",
    salesCock: "Mauzo ya Jogoo",
    salesHen: "Mauzo ya Tetea",
    salesChicks: "Mauzo ya Vifaranga",
    voiceNote: "Sema Taarifa (Sauti)",
    uploadPhoto: "Piga / Pakia Picha ya Banda",
    reviewSave: "Kagua & Hifadhi",
    confirmSave: "Thibitisha Kuhifadhi",
    cancel: "Ghairi",
    preSaveTitle: "Kagua Kabla ya Kuhifadhi",
    remainingBirds: "Kuku Watakaobaki",
    dailyReport: "Ripoti ya Siku",
    weeklyReport: "Ripoti ya Wiki (Siku 7)",
    monthlyReport: "Ripoti ya Mwezi (Siku 30)",
    allTimeReport: "Mwenendo Mzima",
    exportCsv: "Pakua CSV",
    printPdf: "Chapisha PDF",
    noData: "Hakuna kumbukumbu bado.",
    cock: "Jogoo (Cock)",
    hen: "Tetea (Hen)",
    m0_1: "Miezi 0–1 (Kifuranga)",
    m1_3: "Miezi 1–3",
    m3_6: "Miezi 3–6",
    actions: "Vitendo",
    delete: "Futa",
    savedSuccess: "Taarifa zimehifadhiwa kikamilifu na ripoti zimesasishwa!",
    listening: "Inasikiliza... sema idadi ya mayai au chakula.",
    farmSettings: "Mipangilio ya Shamba & Kifurushi",
    resetDemo: "Rejesha Data za Mfano",
  },
  en: {
    appName: "KukuPro OS",
    tagline: "Modern Poultry Farm Management System",
    login: "Sign In",
    register: "Register",
    demoMode: "Try Demo Mode",
    emailOrPhone: "Email or Phone Number",
    password: "Password",
    fullName: "Full Name",
    alreadyHaveAccount: "Already have an account? Sign In",
    needAccount: "Need an account? Register",
    farmSetup: "Farm Setup",
    farmName: "Farm Name",
    location: "Location (e.g. Kongwa, Dodoma)",
    initialFlock: "Initial Flock Count by Age",
    saveFarm: "Save & Launch Dashboard",
    plans: "Select Subscription Plan",
    planFree: "Basic (Free / Demo)",
    planPro: "Farmer Pro",
    planBiz: "Enterprise",
    perMonth: "/month",
    payWith: "Pay via Mobile Money",
    continue: "Continue",
    dashboard: "Dashboard",
    dailyLog: "Smart Daily Log",
    reports: "Reports",
    settings: "Settings",
    logout: "Sign Out",
    totalBirds: "Total Birds",
    eggsCollected: "Total Eggs",
    mortality: "Total Mortality",
    feedUsed: "Feed Used (Kg)",
    totalCost: "Total Cost (TZS)",
    totalSales: "Total Sales (TZS)",
    netProfit: "Net Profit / Loss",
    sustainability: "Sustainability Score",
    flockBreakdown: "Flock Breakdown by Age",
    budgetChart: "Budget: Income vs Expenses",
    eggsTrend: "Eggs & Mortality Trend",
    date: "Date",
    deathsByAge: "Deaths by Age Group",
    eggsCount: "Eggs Collected",
    feedKg: "Feed Used (Kg)",
    treatment: "Vaccination / Treatment",
    medicine: "Medicine Name",
    costTzs: "Cost (TZS)",
    fertilizerKg: "Fertilizer Collected (Kg)",
    incubatedEggs: "Incubated Eggs",
    hatchedChicks: "Hatched Chicks",
    salesBreakdown: "Daily Sales (TZS)",
    salesEggs: "Egg Sales",
    salesCock: "Cock Sales",
    salesHen: "Hen Sales",
    salesChicks: "Chick Sales",
    voiceNote: "Voice Input (Speak)",
    uploadPhoto: "Upload Coop Photo",
    reviewSave: "Review & Save",
    confirmSave: "Confirm & Save",
    cancel: "Cancel",
    preSaveTitle: "Pre-Save Review",
    remainingBirds: "Estimated Remaining Birds",
    dailyReport: "Daily Report",
    weeklyReport: "Weekly Report (7 Days)",
    monthlyReport: "Monthly Report (30 Days)",
    allTimeReport: "All-Time Trend",
    exportCsv: "Export CSV",
    printPdf: "Print PDF",
    noData: "No records found yet.",
    cock: "Cock",
    hen: "Hen",
    m0_1: "0–1 Month (Chicks)",
    m1_3: "1–3 Months",
    m3_6: "3–6 Months",
    actions: "Actions",
    delete: "Delete",
    savedSuccess: "Daily log saved successfully and reports updated!",
    listening: "Listening... speak egg count or feed.",
    farmSettings: "Farm & Subscription Settings",
    resetDemo: "Reset Sample Data",
  },
};

const AGE_GROUPS = [
  { key: "cock", labelKey: "cock", color: "#14532d" },
  { key: "hen", labelKey: "hen", color: "#15803d" },
  { key: "m0_1", labelKey: "m0_1", color: "#d97706" },
  { key: "m1_3", labelKey: "m1_3", color: "#b45309" },
  { key: "m3_6", labelKey: "m3_6", color: "#4d7c0f" },
];

const emptyByGroup = () => ({ cock: 0, hen: 0, m0_1: 0, m1_3: 0, m3_6: 0 });
const sumObj = (obj) => Object.values(obj || {}).reduce((a, b) => a + (Number(b) || 0), 0);

// Realistic initial sample data for instant preview
const createSampleData = () => {
  const today = new Date();
  const makeDate = (daysAgo) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().slice(0, 10);
  };

  return {
    user: { name: "Juma Mfugaji", contact: "0754 000 111", plan: "pro" },
    farm: {
      name: "Banda Kuu — Kongwa",
      location: "Kongwa, Dodoma",
      counts: { cock: 18, hen: 145, m0_1: 60, m1_3: 35, m3_6: 22 },
    },
    logs: [
      {
        id: 1005,
        date: makeDate(0),
        dead: { cock: 0, hen: 1, m0_1: 0, m1_3: 0, m3_6: 0 },
        deadTotal: 1,
        remainTotal: 280,
        eggs: 124,
        feedKg: 32,
        treatment: "Vitamins",
        medicine: "Vita-Stress",
        cost: 12000,
        fertilizerKg: 18,
        incubatedEggs: 0,
        hatchedChicks: 0,
        salesEggs: 49600,
        salesCock: 0,
        salesHen: 0,
        salesChicks: 0,
        salesAmount: 49600,
        photo: null,
      },
      {
        id: 1004,
        date: makeDate(2),
        dead: { cock: 0, hen: 0, m0_1: 2, m1_3: 0, m3_6: 0 },
        deadTotal: 2,
        remainTotal: 281,
        eggs: 118,
        feedKg: 31,
        treatment: "Newcastle Vaccine",
        medicine: "Lasota",
        cost: 25000,
        fertilizerKg: 15,
        incubatedEggs: 30,
        hatchedChicks: 0,
        salesEggs: 47200,
        salesCock: 35000,
        salesHen: 0,
        salesChicks: 0,
        salesAmount: 82200,
        photo: null,
      },
      {
        id: 1003,
        date: makeDate(5),
        dead: { cock: 0, hen: 1, m0_1: 1, m1_3: 0, m3_6: 0 },
        deadTotal: 2,
        remainTotal: 283,
        eggs: 115,
        feedKg: 30,
        treatment: "Routine Deworming",
        medicine: "Piperazine",
        cost: 15000,
        fertilizerKg: 20,
        incubatedEggs: 0,
        hatchedChicks: 24,
        salesEggs: 46000,
        salesCock: 0,
        salesHen: 28000,
        salesChicks: 48000,
        salesAmount: 122000,
        photo: null,
      },
      {
        id: 1002,
        date: makeDate(10),
        dead: { cock: 0, hen: 0, m0_1: 1, m1_3: 1, m3_6: 0 },
        deadTotal: 2,
        remainTotal: 285,
        eggs: 112,
        feedKg: 29,
        treatment: "",
        medicine: "",
        cost: 8000,
        fertilizerKg: 12,
        incubatedEggs: 0,
        hatchedChicks: 0,
        salesEggs: 44800,
        salesCock: 0,
        salesHen: 0,
        salesChicks: 0,
        salesAmount: 44800,
        photo: null,
      },
      {
        id: 1001,
        date: makeDate(18),
        dead: { cock: 0, hen: 0, m0_1: 0, m1_3: 0, m3_6: 0 },
        deadTotal: 0,
        remainTotal: 287,
        eggs: 108,
        feedKg: 28,
        treatment: "Gumboro",
        medicine: "Gumboro IBD",
        cost: 18000,
        fertilizerKg: 16,
        incubatedEggs: 40,
        hatchedChicks: 0,
        salesEggs: 43200,
        salesCock: 20000,
        salesHen: 0,
        salesChicks: 0,
        salesAmount: 63200,
        photo: null,
      },
    ],
  };
};

// Format currency in TZS
const fmtTZS = (n) => `${Number(n || 0).toLocaleString()} TZS`;

export default function App() {
  const [lang, setLang] = useState("sw");
  const t = DICT[lang];

  // Persistent app state
  const [appState, setAppState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      user: null,
      farm: null,
      logs: [],
    };
  });

  // Navigation & UI states
  const [authStep, setAuthStep] = useState("login"); // login | register | farmSetup | plans
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | daily | reports | settings
  const [reportTab, setReportTab] = useState("weekly"); // daily | weekly | monthly | all
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Auth forms
  const [authMode, setAuthMode] = useState("login"); // login | register
  const [authForm, setAuthForm] = useState({ name: "", contact: "", password: "" });
  const [farmForm, setFarmForm] = useState({
    name: "Banda Kuu — Kongwa",
    location: "Kongwa, Dodoma",
    counts: { cock: 15, hen: 120, m0_1: 50, m1_3: 20, m3_6: 10 },
  });
  const [selectedPlan, setSelectedPlan] = useState("pro");
  const [paymentMethod, setPaymentMethod] = useState("M-Pesa");

  // Smart Daily Log form
  const [logForm, setLogForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    dead: emptyByGroup(),
    eggs: 0,
    feedKg: 0,
    treatment: "",
    medicine: "",
    cost: 0,
    fertilizerKg: 0,
    incubatedEggs: 0,
    hatchedChicks: 0,
    salesEggs: 0,
    salesCock: 0,
    salesHen: 0,
    salesChicks: 0,
    photo: null,
  });
  const [showReview, setShowReview] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {}
  }, [appState]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Determine current view
  const isAuthenticated = Boolean(appState.user && appState.farm);

  // Compute totals & KPIs
  const totalBirds = useMemo(
    () => (appState.farm ? sumObj(appState.farm.counts) : 0),
    [appState.farm]
  );

  const totals = useMemo(() => {
    return appState.logs.reduce(
      (acc, l) => {
        acc.dead += Number(l.deadTotal) || 0;
        acc.eggs += Number(l.eggs) || 0;
        acc.feedKg += Number(l.feedKg) || 0;
        acc.cost += Number(l.cost) || 0;
        acc.fertilizerKg += Number(l.fertilizerKg) || 0;
        acc.incubatedEggs += Number(l.incubatedEggs) || 0;
        acc.hatchedChicks += Number(l.hatchedChicks) || 0;
        acc.salesAmount += Number(l.salesAmount) || 0;
        return acc;
      },
      {
        dead: 0,
        eggs: 0,
        feedKg: 0,
        cost: 0,
        fertilizerKg: 0,
        incubatedEggs: 0,
        hatchedChicks: 0,
        salesAmount: 0,
      }
    );
  }, [appState.logs]);

  const netProfit = totals.salesAmount - totals.cost;

  const sustainabilityScore = useMemo(() => {
    if (totals.salesAmount <= 0 && totals.cost <= 0) return 0;
    const profitRatio = totals.salesAmount / Math.max(totals.cost, 1);
    const fertBonus = totals.fertilizerKg > 0 ? 15 : 0;
    const hatchBonus = totals.hatchedChicks > 0 ? 10 : 0;
    const mortalityPenalty = Math.min(20, totals.dead * 1.5);
    return Math.max(0, Math.min(100, Math.round(profitRatio * 35 + fertBonus + hatchBonus - mortalityPenalty)));
  }, [totals]);

  // Filtered logs for reports
  const getLogsByDays = (days) => {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return appState.logs.filter((l) => new Date(l.date).getTime() >= cutoff);
  };

  const todayLogs = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return appState.logs.filter((l) => l.date === todayStr);
  }, [appState.logs]);

  const weeklyLogs = useMemo(() => getLogsByDays(7), [appState.logs]);
  const monthlyLogs = useMemo(() => getLogsByDays(30), [appState.logs]);

  // Auth Handlers
  const handleDemoLogin = () => {
    const sample = createSampleData();
    setAppState(sample);
    setActiveTab("dashboard");
    showToast(lang === "sw" ? "Umeingia kwenye Demo Mode!" : "Signed in to Demo Mode!");
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!authForm.contact || !authForm.password) return;
    setAppState((prev) => ({
      ...prev,
      user: {
        name: authForm.name || authForm.contact,
        contact: authForm.contact,
        plan: "free",
      },
    }));
    setAuthStep("farmSetup");
  };

  const handleFarmSetupSubmit = (e) => {
    e.preventDefault();
    setAppState((prev) => ({
      ...prev,
      farm: { ...farmForm },
    }));
    setAuthStep("plans");
  };

  const handlePlanConfirm = () => {
    setAppState((prev) => ({
      ...prev,
      user: { ...prev.user, plan: selectedPlan },
    }));
    setActiveTab("dashboard");
    showToast(lang === "sw" ? "Kifurushi kimeamilishwa! Karibu." : "Plan activated! Welcome.");
  };

  const handleLogout = () => {
    setAppState({ user: null, farm: null, logs: [] });
    setAuthStep("login");
    setActiveTab("dashboard");
  };

  // Voice Input Simulation / Web Speech API
  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.lang = lang === "sw" ? "sw-TZ" : "en-US";
      setIsListening(true);
      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        const numbers = transcript.match(/\d+/g);
        if (numbers && numbers.length > 0) {
          setLogForm((p) => ({ ...p, eggs: Number(numbers[0]) }));
        }
        showToast(`${lang === "sw" ? "Umesema" : "Heard"}: "${transcript}"`);
        setIsListening(false);
      };
      rec.onerror = () => {
        setIsListening(false);
        showToast(lang === "sw" ? "Sauti haikutambulika, jaribu tena." : "Voice not recognized.", "error");
      };
      rec.start();
    } else {
      setIsListening(true);
      setTimeout(() => {
        setLogForm((p) => ({ ...p, eggs: p.eggs + 15, feedKg: p.feedKg + 10 }));
        setIsListening(false);
        showToast(
          lang === "sw"
            ? "Demo ya sauti: +15 mayai, +10kg chakula imeongezwa."
            : "Voice demo: +15 eggs, +10kg feed added."
        );
      }, 1500);
    }
  };

  // Photo Upload Handler
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setLogForm((p) => ({ ...p, photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  // Save Daily Log
  const handleSaveLog = () => {
    const deadTotal = sumObj(logForm.dead);
    const salesAmount =
      (Number(logForm.salesEggs) || 0) +
      (Number(logForm.salesCock) || 0) +
      (Number(logForm.salesHen) || 0) +
      (Number(logForm.salesChicks) || 0);

    const updatedCounts = {};
    AGE_GROUPS.forEach((g) => {
      const current = Number(appState.farm.counts[g.key]) || 0;
      const d = Number(logForm.dead[g.key]) || 0;
      updatedCounts[g.key] = Math.max(0, current - d);
    });

    const newLog = {
      id: Date.now(),
      ...logForm,
      deadTotal,
      remainTotal: sumObj(updatedCounts),
      salesAmount,
    };

    setAppState((prev) => ({
      ...prev,
      farm: { ...prev.farm, counts: updatedCounts },
      logs: [newLog, ...prev.logs],
    }));

    setLogForm({
      date: new Date().toISOString().slice(0, 10),
      dead: emptyByGroup(),
      eggs: 0,
      feedKg: 0,
      treatment: "",
      medicine: "",
      cost: 0,
      fertilizerKg: 0,
      incubatedEggs: 0,
      hatchedChicks: 0,
      salesEggs: 0,
      salesCock: 0,
      salesHen: 0,
      salesChicks: 0,
      photo: null,
    });
    setShowReview(false);
    setActiveTab("dashboard");
    showToast(t.savedSuccess);
  };

  const handleDeleteLog = (id) => {
    setAppState((prev) => ({
      ...prev,
      logs: prev.logs.filter((l) => l.id !== id),
    }));
    showToast(lang === "sw" ? "Kumbukumbu imefutwa." : "Record deleted.");
  };

  // Export CSV
  const exportCSV = (logsToExport) => {
    const headers = [
      "Date",
      "Farm",
      "Dead_Total",
      "Remain_Total",
      "Eggs",
      "Feed_Kg",
      "Treatment",
      "Medicine",
      "Cost_TZS",
      "Fertilizer_Kg",
      "Incubated_Eggs",
      "Hatched_Chicks",
      "Sales_Eggs",
      "Sales_Cock",
      "Sales_Hen",
      "Sales_Chicks",
      "Total_Sales_TZS",
    ];
    const rows = logsToExport.map((l) => [
      l.date,
      `"${appState.farm?.name || ""}"`,
      l.deadTotal,
      l.remainTotal,
      l.eggs,
      l.feedKg,
      `"${l.treatment || ""}"`,
      `"${l.medicine || ""}"`,
      l.cost,
      l.fertilizerKg,
      l.incubatedEggs,
      l.hatchedChicks,
      l.salesEggs || 0,
      l.salesCock || 0,
      l.salesHen || 0,
      l.salesChicks || 0,
      l.salesAmount,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `KukuPro_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(lang === "sw" ? "Ripoti ya CSV imepakuliwa." : "CSV report exported.");
  };

  // Language Toggle Component
  const LangToggle = () => (
    <button
      onClick={() => setLang(lang === "sw" ? "en" : "sw")}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold border border-white/20 transition cursor-pointer"
      title="Switch Language"
    >
      <Globe className="w-3.5 h-3.5" />
      <span>{lang === "sw" ? "SW | EN" : "EN | SW"}</span>
    </button>
  );

  // =========================
  // AUTH / ONBOARDING VIEWS
  // =========================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f6f8f6] flex flex-col">
        {/* Top Bar */}
        <header className="bg-[#14532d] text-white px-4 py-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#d97706] flex items-center justify-center text-white font-bold">
              <Bird className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">{t.appName}</span>
          </div>
          <LangToggle />
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-emerald-900/10 overflow-hidden">
            {/* Auth Header Banner */}
            <div className="bg-[#14532d] text-white p-6 relative overflow-hidden">
              <div className="absolute -right-6 -bottom-6 opacity-10">
                <Bird className="w-32 h-32" />
              </div>
              <h1 className="text-2xl font-bold">{t.appName}</h1>
              <p className="text-emerald-100 text-sm mt-1">{t.tagline}</p>
            </div>

            <div className="p-6">
              {authStep === "login" && (
                <div>
                  <div className="flex gap-2 mb-5 p-1 bg-slate-100 rounded-xl">
                    <button
                      onClick={() => setAuthMode("login")}
                      className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                        authMode === "login"
                          ? "bg-white text-[#14532d] shadow-sm"
                          : "text-slate-500"
                      }`}
                    >
                      {t.login}
                    </button>
                    <button
                      onClick={() => setAuthMode("register")}
                      className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                        authMode === "register"
                          ? "bg-white text-[#14532d] shadow-sm"
                          : "text-slate-500"
                      }`}
                    >
                      {t.register}
                    </button>
                  </div>

                  <form onSubmit={handleAuthSubmit} className="space-y-4">
                    {authMode === "register" && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          {t.fullName}
                        </label>
                        <input
                          type="text"
                          required
                          value={authForm.name}
                          onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                          placeholder="mf. Juma Mfugaji"
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#14532d]"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t.emailOrPhone}
                      </label>
                      <input
                        type="text"
                        required
                        value={authForm.contact}
                        onChange={(e) => setAuthForm({ ...authForm, contact: e.target.value })}
                        placeholder="0754 000 000 / email@farm.co.tz"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#14532d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t.password}
                      </label>
                      <input
                        type="password"
                        required
                        value={authForm.password}
                        onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                        placeholder="••••••••"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#14532d]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white font-semibold transition flex items-center justify-center gap-2 shadow-sm"
                    >
                      <span>{authMode === "login" ? t.login : t.register}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  <div className="my-4 flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-200" />
                    <span className="text-xs text-slate-400">AU / OR</span>
                    <div className="h-px flex-1 bg-slate-200" />
                  </div>

                  <button
                    onClick={handleDemoLogin}
                    className="w-full py-3 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white font-semibold transition flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{t.demoMode}</span>
                  </button>
                </div>
              )}

              {authStep === "farmSetup" && (
                <form onSubmit={handleFarmSetupSubmit} className="space-y-4">
                  <h2 className="text-lg font-bold text-[#14532d]">{t.farmSetup}</h2>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.farmName}
                    </label>
                    <input
                      type="text"
                      required
                      value={farmForm.name}
                      onChange={(e) => setFarmForm({ ...farmForm, name: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#14532d]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.location}
                    </label>
                    <input
                      type="text"
                      required
                      value={farmForm.location}
                      onChange={(e) => setFarmForm({ ...farmForm, location: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#14532d]"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-600 mb-2">{t.initialFlock}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {AGE_GROUPS.map((g) => (
                        <div key={g.key} className="bg-slate-50 p-2 rounded-xl border border-slate-200">
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            {t[g.labelKey]}
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={farmForm.counts[g.key]}
                            onChange={(e) =>
                              setFarmForm({
                                ...farmForm,
                                counts: {
                                  ...farmForm.counts,
                                  [g.key]: Math.max(0, Number(e.target.value)),
                                },
                              })
                            }
                            className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white font-semibold text-[#14532d]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white font-semibold transition"
                  >
                    {t.continue}
                  </button>
                </form>
              )}

              {authStep === "plans" && (
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-[#14532d]">{t.plans}</h2>
                  <div className="space-y-2.5">
                    {[
                      { id: "free", name: t.planFree, price: "TSh 0", features: "Smart Daily Log, 7-day summary" },
                      { id: "pro", name: t.planPro, price: "TSh 15,000", features: "Auto Reports, CSV/PDF, Voice Log, Offline Sync" },
                      { id: "biz", name: t.planBiz, price: "TSh 45,000", features: "Multi-Farm, Team Access, Priority Support" },
                    ].map((plan) => (
                      <div
                        key={plan.id}
                        onClick={() => setSelectedPlan(plan.id)}
                        className={`p-3.5 rounded-xl border-2 cursor-pointer transition flex items-center justify-between ${
                          selectedPlan === plan.id
                            ? "border-[#14532d] bg-emerald-50/60"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div>
                          <div className="font-bold text-slate-900">{plan.name}</div>
                          <div className="text-xs text-slate-500">{plan.features}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-[#14532d]">{plan.price}</div>
                          <div className="text-[10px] text-slate-400">{t.perMonth}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {selectedPlan !== "free" && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                      <p className="text-xs font-semibold text-amber-900 mb-2 flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5" /> {t.payWith}
                      </p>
                      <div className="flex gap-2">
                        {["M-Pesa", "Tigo Pesa", "Airtel Money"].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setPaymentMethod(m)}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition ${
                              paymentMethod === m
                                ? "bg-[#d97706] text-white border-[#d97706]"
                                : "bg-white text-slate-700 border-amber-200"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handlePlanConfirm}
                    className="w-full py-3 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white font-semibold transition"
                  >
                    {t.saveFarm}
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================
  // MAIN APP SHELL
  // =========================
  return (
    <div className="min-h-screen bg-[#f4f6f4] flex flex-col md:flex-row text-slate-800">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium text-white transition ${
            toast.type === "error" ? "bg-red-600" : "bg-[#14532d]"
          }`}
        >
          {toast.type === "error" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-[#14532d] text-white shrink-0 print:hidden">
        <div className="p-5 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-[#d97706] flex items-center justify-center shadow-inner">
            <Bird className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">{t.appName}</h1>
            <p className="text-[11px] text-emerald-200 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {appState.farm?.location}
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: "dashboard", label: t.dashboard, icon: LayoutDashboard },
            { id: "daily", label: t.dailyLog, icon: ClipboardPlus },
            { id: "reports", label: t.reports, icon: FileBarChart2 },
            { id: "settings", label: t.settings, icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#d97706] text-white shadow-sm"
                    : "text-emerald-100 hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <LangToggle />
            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-950/60 text-amber-300 font-bold">
              {appState.user?.plan || "PRO"}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-emerald-200 hover:bg-white/10 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.logout}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-[#14532d] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm print:hidden">
        <div className="flex items-center gap-2">
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-1">
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-bold">{t.appName}</span>
        </div>
        <LangToggle />
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#14532d] text-white px-3 pb-4 space-y-1 print:hidden">
          {[
            { id: "dashboard", label: t.dashboard, icon: LayoutDashboard },
            { id: "daily", label: t.dailyLog, icon: ClipboardPlus },
            { id: "reports", label: t.reports, icon: FileBarChart2 },
            { id: "settings", label: t.settings, icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm ${
                  activeTab === item.id ? "bg-[#d97706] text-white" : "text-emerald-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-emerald-200"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.logout}</span>
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#14532d]">
                {activeTab === "dashboard" && t.dashboard}
                {activeTab === "daily" && t.dailyLog}
                {activeTab === "reports" && t.reports}
                {activeTab === "settings" && t.farmSettings}
              </h2>
              <p className="text-sm text-slate-500">
                {appState.farm?.name} • {appState.farm?.location}
              </p>
            </div>
            {activeTab === "dashboard" && (
              <button
                onClick={() => setActiveTab("daily")}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.dailyLog}</span>
              </button>
            )}
          </div>

          {/* 1. DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                <KpiCard title={t.totalBirds} value={totalBirds} icon={Bird} accent="emerald" />
                <KpiCard title={t.eggsCollected} value={totals.eggs} icon={Egg} accent="amber" />
                <KpiCard title={t.mortality} value={totals.dead} icon={Skull} accent="red" />
                <KpiCard title={t.feedUsed} value={`${totals.feedKg} Kg`} icon={Wheat} accent="lime" />
                <KpiCard title={t.totalCost} value={fmtTZS(totals.cost)} icon={Wallet} accent="slate" />
                <KpiCard title={t.totalSales} value={fmtTZS(totals.salesAmount)} icon={TrendingUp} accent="emerald" />
                <KpiCard
                  title={t.netProfit}
                  value={fmtTZS(netProfit)}
                  icon={Wallet}
                  accent={netProfit >= 0 ? "emerald" : "red"}
                />
                <KpiCard
                  title={t.sustainability}
                  value={`${sustainabilityScore}%`}
                  icon={Leaf}
                  accent="amber"
                />
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Eggs & Mortality SVG Chart */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <h3 className="font-bold text-slate-800 mb-4">{t.eggsTrend}</h3>
                  <SimpleBarChart
                    logs={[...appState.logs].slice(0, 7).reverse()}
                    valueKey="eggs"
                    color="#14532d"
                    label={t.eggsCount}
                  />
                </div>

                {/* Budget Comparison */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                  <h3 className="font-bold text-slate-800 mb-4">{t.budgetChart}</h3>
                  <div className="space-y-4 mt-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-slate-600">{t.totalSales}</span>
                        <span className="font-bold text-[#14532d]">{fmtTZS(totals.salesAmount)}</span>
                      </div>
                      <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#14532d] rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(
                              100,
                              (totals.salesAmount / Math.max(totals.salesAmount, totals.cost, 1)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-slate-600">{t.totalCost}</span>
                        <span className="font-bold text-[#d97706]">{fmtTZS(totals.cost)}</span>
                      </div>
                      <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#d97706] rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(
                              100,
                              (totals.cost / Math.max(totals.salesAmount, totals.cost, 1)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-sm text-slate-500">{t.sustainability}</span>
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#14532d] font-bold text-sm">
                        {sustainabilityScore} / 100%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Flock Breakdown */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-4">{t.flockBreakdown}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {AGE_GROUPS.map((g) => {
                    const count = appState.farm?.counts?.[g.key] || 0;
                    const pct = totalBirds > 0 ? Math.round((count / totalBirds) * 100) : 0;
                    return (
                      <div
                        key={g.key}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: g.color }} />
                          <span className="text-xs font-semibold text-slate-400">{pct}%</span>
                        </div>
                        <div className="text-2xl font-bold text-slate-800">{count}</div>
                        <div className="text-xs text-slate-500 mt-1">{t[g.labelKey]}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 2. SMART DAILY LOG */}
          {activeTab === "daily" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 md:p-6">
              {/* Quick Smart Actions: Voice & Photo */}
              <div className="flex flex-wrap gap-3 mb-6 pb-5 border-b border-slate-100">
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    isListening
                      ? "bg-red-50 border-red-300 text-red-700 animate-pulse"
                      : "bg-emerald-50 border-emerald-200 text-[#14532d] hover:bg-emerald-100"
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>{isListening ? t.listening : t.voiceNote}</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100 transition cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{t.uploadPhoto}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </div>

              {logForm.photo && (
                <div className="mb-5">
                  <img
                    src={logForm.photo}
                    alt="Coop Preview"
                    className="h-32 w-auto rounded-xl object-cover border border-slate-200"
                  />
                </div>
              )}

              <div className="space-y-6">
                <div className="max-w-xs">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">{t.date}</label>
                  <input
                    type="date"
                    value={logForm.date}
                    onChange={(e) => setLogForm({ ...logForm, date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#14532d]"
                  />
                </div>

                {/* Mortality by Age */}
                <div>
                  <h4 className="text-sm font-bold text-slate-700 mb-3">{t.deathsByAge}</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {AGE_GROUPS.map((g) => (
                      <div key={g.key} className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          {t[g.labelKey]} ({appState.farm?.counts?.[g.key] || 0})
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={logForm.dead[g.key]}
                          onChange={(e) =>
                            setLogForm({
                              ...logForm,
                              dead: { ...logForm.dead, [g.key]: Math.max(0, Number(e.target.value)) },
                            })
                          }
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Production & Health */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <NumberField
                    label={t.eggsCount}
                    value={logForm.eggs}
                    onChange={(v) => setLogForm({ ...logForm, eggs: v })}
                  />
                  <NumberField
                    label={t.feedKg}
                    value={logForm.feedKg}
                    onChange={(v) => setLogForm({ ...logForm, feedKg: v })}
                  />
                  <NumberField
                    label={t.costTzs}
                    value={logForm.cost}
                    onChange={(v) => setLogForm({ ...logForm, cost: v })}
                  />
                  <NumberField
                    label={t.fertilizerKg}
                    value={logForm.fertilizerKg}
                    onChange={(v) => setLogForm({ ...logForm, fertilizerKg: v })}
                  />
                  <NumberField
                    label={t.incubatedEggs}
                    value={logForm.incubatedEggs}
                    onChange={(v) => setLogForm({ ...logForm, incubatedEggs: v })}
                  />
                  <NumberField
                    label={t.hatchedChicks}
                    value={logForm.hatchedChicks}
                    onChange={(v) => setLogForm({ ...logForm, hatchedChicks: v })}
                  />
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.treatment}
                    </label>
                    <input
                      type="text"
                      value={logForm.treatment}
                      onChange={(e) => setLogForm({ ...logForm, treatment: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#14532d]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.medicine}
                    </label>
                    <input
                      type="text"
                      value={logForm.medicine}
                      onChange={(e) => setLogForm({ ...logForm, medicine: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#14532d]"
                    />
                  </div>
                </div>

                {/* Sales Breakdown */}
                <div>
                  <h4 className="text-sm font-bold text-slate-700 mb-3">{t.salesBreakdown}</h4>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <NumberField
                      label={t.salesEggs}
                      value={logForm.salesEggs}
                      onChange={(v) => setLogForm({ ...logForm, salesEggs: v })}
                    />
                    <NumberField
                      label={t.salesCock}
                      value={logForm.salesCock}
                      onChange={(v) => setLogForm({ ...logForm, salesCock: v })}
                    />
                    <NumberField
                      label={t.salesHen}
                      value={logForm.salesHen}
                      onChange={(v) => setLogForm({ ...logForm, salesHen: v })}
                    />
                    <NumberField
                      label={t.salesChicks}
                      value={logForm.salesChicks}
                      onChange={(v) => setLogForm({ ...logForm, salesChicks: v })}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowReview(true)}
                    className="px-6 py-3 rounded-xl bg-[#14532d] hover:bg-[#166534] text-white font-semibold shadow-sm transition cursor-pointer"
                  >
                    {t.reviewSave}
                  </button>
                </div>
              </div>

              {/* Pre-Save Review Modal */}
              {showReview && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
                    <h3 className="text-lg font-bold text-[#14532d]">{t.preSaveTitle}</h3>
                    <div className="text-sm space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="flex justify-between">
                        <span className="text-slate-500">{t.date}:</span>
                        <span className="font-semibold">{logForm.date}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">{t.mortality}:</span>
                        <span className="font-semibold text-red-600">{sumObj(logForm.dead)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">{t.remainingBirds}:</span>
                        <span className="font-semibold text-[#14532d]">
                          {Math.max(0, totalBirds - sumObj(logForm.dead))}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">{t.eggsCount}:</span>
                        <span className="font-semibold">{logForm.eggs}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">{t.totalCost}:</span>
                        <span className="font-semibold">{fmtTZS(logForm.cost)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">{t.totalSales}:</span>
                        <span className="font-semibold text-[#14532d]">
                          {fmtTZS(
                            (Number(logForm.salesEggs) || 0) +
                              (Number(logForm.salesCock) || 0) +
                              (Number(logForm.salesHen) || 0) +
                              (Number(logForm.salesChicks) || 0)
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowReview(false)}
                        className="flex-1 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-600"
                      >
                        {t.cancel}
                      </button>
                      <button
                        onClick={handleSaveLog}
                        className="flex-1 py-2.5 rounded-xl bg-[#14532d] text-white font-semibold"
                      >
                        {t.confirmSave}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. AUTO REPORTS */}
          {activeTab === "reports" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl shadow-sm border border-slate-100 print:hidden">
                <div className="flex flex-wrap gap-2">
                  {[
                    ["daily", t.dailyReport],
                    ["weekly", t.weeklyReport],
                    ["monthly", t.monthlyReport],
                    ["all", t.allTimeReport],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      onClick={() => setReportTab(k)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        reportTab === k
                          ? "bg-[#14532d] text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      exportCSV(
                        reportTab === "daily"
                          ? todayLogs
                          : reportTab === "weekly"
                          ? weeklyLogs
                          : reportTab === "monthly"
                          ? monthlyLogs
                          : appState.logs
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-[#14532d] text-xs font-semibold border border-emerald-200 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.exportCsv}</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{t.printPdf}</span>
                  </button>
                </div>
              </div>

              <ReportTable
                logs={
                  reportTab === "daily"
                    ? todayLogs
                    : reportTab === "weekly"
                    ? weeklyLogs
                    : reportTab === "monthly"
                    ? monthlyLogs
                    : appState.logs
                }
                t={t}
                onDelete={handleDeleteLog}
              />
            </div>
          )}

          {/* 4. SETTINGS */}
          {activeTab === "settings" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
              <div>
                <h3 className="font-bold text-slate-800 mb-3">{t.farmSetup}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      {t.farmName}
                    </label>
                    <input
                      type="text"
                      value={appState.farm?.name || ""}
                      onChange={(e) =>
                        setAppState((p) => ({
                          ...p,
                          farm: { ...p.farm, name: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      {t.location}
                    </label>
                    <input
                      type="text"
                      value={appState.farm?.location || ""}
                      onChange={(e) =>
                        setAppState((p) => ({
                          ...p,
                          farm: { ...p.farm, location: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <ShieldCheck className="w-5 h-5 text-[#14532d]" />
                  <span>
                    {lang === "sw" ? "Kifurushi cha sasa:" : "Current plan:"}{" "}
                    <strong className="uppercase text-[#14532d]">{appState.user?.plan || "PRO"}</strong>
                  </span>
                </div>
                <button
                  onClick={() => {
                    setAppState(createSampleData());
                    showToast(lang === "sw" ? "Data za mfano zimerejeshwa." : "Sample data reset.");
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {t.resetDemo}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// =========================
// HELPER COMPONENTS
// =========================

function KpiCard({ title, value, icon: Icon, accent }) {
  const styles = {
    emerald: "bg-emerald-50 text-[#14532d]",
    amber: "bg-amber-50 text-[#b45309]",
    red: "bg-red-50 text-red-700",
    lime: "bg-lime-50 text-lime-800",
    slate: "bg-slate-100 text-slate-700",
  };
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-slate-500">{title}</span>
        <div className={`p-2 rounded-xl ${styles[accent] || styles.emerald}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-xl md:text-2xl font-bold text-slate-900 truncate">{value}</div>
    </div>
  );
}

function NumberField({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
      <input
        type="number"
        min="0"
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#14532d]"
      />
    </div>
  );
}

function SimpleBarChart({ logs, valueKey, color, label }) {
  if (!logs || logs.length === 0) {
    return <div className="h-44 flex items-center justify-center text-sm text-slate-400">No data</div>;
  }
  const maxVal = Math.max(...logs.map((l) => Number(l[valueKey]) || 0), 1);

  return (
    <div className="h-44 flex items-end gap-2 pt-4">
      {logs.map((l) => {
        const val = Number(l[valueKey]) || 0;
        const heightPct = Math.max(8, (val / maxVal) * 100);
        return (
          <div key={l.id} className="flex-1 flex flex-col items-center justify-end h-full group">
            <span className="text-[10px] font-bold text-slate-600 mb-1 opacity-0 group-hover:opacity-100 transition">
              {val}
            </span>
            <div
              className="w-full max-w-[36px] rounded-t-lg transition-all duration-500"
              style={{ height: `${heightPct}%`, backgroundColor: color }}
              title={`${l.date}: ${val} ${label}`}
            />
            <span className="text-[10px] text-slate-400 mt-1.5 truncate w-full text-center">
              {l.date.slice(5)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function ReportTable({ logs, t, onDelete }) {
  if (!logs || logs.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center text-slate-400 border border-slate-100">
        {t.noData}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
            <th className="p-3">{t.date}</th>
            <th className="p-3">{t.mortality}</th>
            <th className="p-3">{t.remainingBirds}</th>
            <th className="p-3">{t.eggsCount}</th>
            <th className="p-3">{t.feedKg}</th>
            <th className="p-3">{t.treatment}</th>
            <th className="p-3">{t.fertilizerKg}</th>
            <th className="p-3">{t.costTzs}</th>
            <th className="p-3">{t.totalSales}</th>
            <th className="p-3 print:hidden">{t.actions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {logs.map((l) => (
            <tr key={l.id} className="hover:bg-slate-50/70">
              <td className="p-3 font-medium whitespace-nowrap">{l.date}</td>
              <td className="p-3 text-red-600 font-semibold">{l.deadTotal}</td>
              <td className="p-3 font-semibold">{l.remainTotal}</td>
              <td className="p-3 font-semibold text-[#14532d]">{l.eggs}</td>
              <td className="p-3">{l.feedKg} Kg</td>
              <td className="p-3 text-xs text-slate-600">
                {l.treatment ? `${l.treatment} (${l.medicine || "-"})` : "-"}
              </td>
              <td className="p-3">{l.fertilizerKg} Kg</td>
              <td className="p-3 whitespace-nowrap">{fmtTZS(l.cost)}</td>
              <td className="p-3 font-semibold text-[#14532d] whitespace-nowrap">
                {fmtTZS(l.salesAmount)}
              </td>
              <td className="p-3 print:hidden">
                <button
                  onClick={() => onDelete(l.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 transition cursor-pointer"
                  title={t.delete}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```
