import React, { useState } from "react";

const MEMBERS_KEY = "kukupro_members_v1";

export default function AuthPage({ onLoginSuccess }) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [plan, setPlan] = useState("Mwezi (10,000 TZS)");
  const [txRef, setTxRef] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getMembers = () => {
    try {
      return JSON.parse(localStorage.getItem(MEMBERS_KEY) || "[]");
    } catch (_) {
      return [];
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanPhone = phone.trim();
    const cleanPin = pin.trim();

    if (!cleanPhone || !cleanPin) {
      setError("Tafadhali jaza namba ya simu na PIN.");
      return;
    }

    const members = getMembers();
    const user = members.find(
      (m) => m.phone === cleanPhone && (m.pin || "1234") === cleanPin
    );

    if (!user) {
      setError("Namba ya simu au PIN si sahihi.");
      return;
    }

    if (user.status !== "Active") {
      setError("Akaunti yako bado inasubiri uthibitisho (Pending) kutoka kwa Admin.");
      return;
    }

    onLoginSuccess(user);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanPin = pin.trim();

    if (!cleanName || !cleanPhone || cleanPin.length < 4) {
      setError("Jaza jina, namba ya simu, na PIN yenye tarakimu angalau 4.");
      return;
    }

    const members = getMembers();
    if (members.some((m) => m.phone === cleanPhone)) {
      setError("Namba hii ya simu tayari imesajiliwa. Tafadhali ingia (Login).");
      return;
    }

    const newMember = {
      id: `m_${Date.now()}`,
      fullName: cleanName,
      phone: cleanPhone,
      pin: cleanPin,
      plan,
      txRef: txRef.trim() || "PENDING",
      status: "Pending",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const updated = [newMember, ...members];
    try {
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(updated));
    } catch (_) {}

    setFullName("");
    setPhone("");
    setPin("");
    setTxRef("");
    setSuccess("Usajili umepokelewa! Subiri Admin athibitishe malipo yako kisha ingia.");
    setMode("login");
  };

  return (
    <div style={ui.page}>
      <div style={ui.wrapper}>
        <div style={ui.brand}>
          <img
            src="/icon.svg"
            alt="KukuPro OS"
            width={48}
            height={48}
            style={{ borderRadius: 12 }}
          />
          <h1 style={ui.h1}>KukuPro OS</h1>
          <p style={ui.sub}>Smart Poultry Management PWA</p>
        </div>

        <div style={ui.card}>
          <div style={ui.tabs}>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setSuccess("");
              }}
              style={mode === "login" ? ui.tabActive : ui.tab}
            >
              Ingia (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
                setSuccess("");
              }}
              style={mode === "register" ? ui.tabActive : ui.tab}
            >
              Jisajili (Register)
            </button>
          </div>

          {error && <div style={ui.error}>{error}</div>}
          {success && <div style={ui.success}>{success}</div>}

          {mode === "login" ? (
            <form onSubmit={handleLogin} style={ui.form}>
              <input
                type="tel"
                placeholder="Namba ya simu (mf. 0719...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="password"
                placeholder="PIN yako"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                style={ui.input}
                required
              />
              <button type="submit" style={ui.btn}>
                Ingia Kwenye Akaunti
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} style={ui.form}>
              <p style={ui.muted}>
                Vifurushi: <strong>10,000 TZS/mwezi</strong> au{" "}
                <strong>100,000 TZS/mwaka</strong>. Lipa kwenda{" "}
                <strong>0719181355</strong> (M-Pesa / Mixx by Yas / Airtel Money).
              </p>
              <input
                placeholder="Jina kamili"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="tel"
                placeholder="Namba ya simu (mf. 0719...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={ui.input}
                required
              />
              <input
                type="password"
                placeholder="Tengeneza PIN (angalau tarakimu 4)"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                style={ui.input}
                required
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
                placeholder="Namba ya muamala / Kumbukumbu"
                value={txRef}
                onChange={(e) => setTxRef(e.target.value)}
                style={ui.input}
              />
              <button type="submit" style={ui.btn}>
                Tuma Ombi la Usajili
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const ui = {
  page: {
    minHeight: "100vh",
    background: "#f0fdf4",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    fontFamily: "system-ui, sans-serif",
    color: "#0f172a",
  },
  wrapper: { width: "100%", maxWidth: 420, display: "grid", gap: 16 },
  brand: { textAlign: "center", display: "grid", justifyItems: "center", gap: 4 },
  h1: { margin: 0, fontSize: 22, color: "#14532d" },
  sub: { margin: 0, fontSize: 13, color: "#475569" },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: 18,
    border: "1px solid #bbf7d0",
    display: "grid",
    gap: 12,
    boxShadow: "0 4px 12px rgba(20, 83, 45, 0.08)",
  },
  tabs: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 },
  tab: {
    padding: 10,
    borderRadius: 8,
    border: "1px solid #dcfce7",
    background: "#f0fdf4",
    color: "#14532d",
    fontWeight: 600,
    cursor: "pointer",
  },
  tabActive: {
    padding: 10,
    borderRadius: 8,
    border: 0,
    background: "#166534",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  form: { display: "grid", gap: 10 },
  muted: { fontSize: 12, color: "#475569", margin: 0, lineHeight: 1.4 },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "8px 10px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
  },
  success: {
    background: "#dcfce7",
    color: "#166534",
    padding: "8px 10px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
  },
  input: {
    padding: "11px 12px",
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    fontSize: 14,
  },
  btn: {
    padding: 12,
    borderRadius: 10,
    border: 0,
    background: "#166534",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 14,
  },
};
