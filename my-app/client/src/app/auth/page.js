"use client";
// auth/page.js

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { isLoggedIn, setToken } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api";

export default function AuthPage() {
  const router = useRouter();
  const qs = useSearchParams();
  const initialMode = useMemo(() => qs.get("mode") || "login", [qs]);

  const [mode, setMode] = useState(initialMode);
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  // login fields
  const [identifier, setIdentifier] = useState(""); // email OR username
  const [password, setPassword] = useState("");

  // register fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");

  const [logged, setLogged] = useState(false);

  // ✅ fixed: properly initialize logged state
  useEffect(() => {
    setLogged(isLoggedIn());
  }, []);

  function switchMode(next) {
    setMode(next);
    setMsg(null);
  }

  // ---------- LOGIN ----------
  async function onLogin(e) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    try {
      const loginPayload = identifier.includes("@")
        ? { email: identifier.trim(), password }
        : { username: identifier.trim(), password };

      const res = await fetch(`${API_BASE}/users/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginPayload),
      });

      let data = null;
      try { data = await res.json(); } catch {}

      if (!res.ok) {
        const m = (data && data.message) || "";
        if (m === "username wrong") throw new Error("Username not found. Please register first.");
        if (m === "password wrong") throw new Error("Wrong password. Try again.");
        if (m === "Missing required fields" && Array.isArray(data.fields)) {
          throw new Error("Missing: " + data.fields.join(", "));
        }
        throw new Error(m || "Unable to login. Check your credentials.");
      }

      // خزّن بيانات المستخدم محليًا (عشان Navbar/الملف الشخصي)
      if (data?.user) {
        try { localStorage.setItem("user", JSON.stringify(data.user)); } catch {}
      }
      if (data?.token) setToken(data.token);

      // ← التوجيه المطلوب
      router.push("/profile");
    } catch (err) {
      setMsg("❌ " + (err?.message || "Something went wrong"));
    } finally {
      setLoading(false);
    }
  }

  // ---------- REGISTER ----------
  async function onRegister(e) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          email: email.trim(),
          address: address.trim(),
          username: username.trim(),
          password,
          phone: phone.trim(),
        }),
      });

      let data = null;
      try { data = await res.json(); } catch {}

      if (!res.ok) {
        const m = (data && data.message) || "";
        if (m === "Missing required fields" && Array.isArray(data.fields)) {
          throw new Error("Missing: " + data.fields.join(", "));
        }
        if (m === "Duplicate" || m.startsWith("This ")) {
          const detail = data.details ? ` (${data.details})` : "";
          throw new Error("User already exists" + detail + ".");
        }
        throw new Error(m || "Registration failed. Check all fields.");
      }


      if (data?.user) {
        try { localStorage.setItem("user", JSON.stringify(data.user)); } catch {}
      }
      if (data?.token) setToken(data.token);

      router.push("/profile");
    } catch (err) {
      setMsg("❌ " + (err?.message || "Something went wrong"));
    } finally {
      setLoading(false);
    }
  }

  const colors = {
    babyPink: "#FADADD",
    navy: "#0B2559",
    flourWhite: "#FFFAF0",
    navyDark: "#071a3b",
  };

  return (
    <div
      style={{
        minHeight: "calc(100dvh - 0px)",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: `linear-gradient(180deg, ${colors.babyPink} 0%, ${colors.flourWhite} 100%)`,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          background: colors.flourWhite,
          border: `1px solid ${colors.babyPink}`,
          borderRadius: 16,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          overflow: "hidden",
        }}
      >
        {/* Tabs */}
        <div
          style={{
            display: "flex",
            background: colors.navy,
            color: "#fff",
            padding: 10,
            gap: 8,
            justifyContent: "center",
          }}
        >
          <button
            onClick={() => switchMode("login")}
            style={{
              background: mode === "login" ? "#fff" : "transparent",
              color: mode === "login" ? colors.navyDark : "#fff",
              border: "none",
              borderRadius: 12,
              padding: "10px 16px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Login
          </button>
          <button
            onClick={() => switchMode("register")}
            style={{
              background: mode === "register" ? "#fff" : "transparent",
              color: mode === "register" ? colors.navyDark : "#fff",
              border: "none",
              borderRadius: 12,
              padding: "10px 16px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Sign Up
          </button>
        </div>

        {/* Message */}
        {msg && (
          <div
            role="alert"
            style={{
              background: "#fff0f0",
              color: "#b00020",
              borderTop: `1px solid ${colors.babyPink}`,
              borderBottom: `1px solid ${colors.babyPink}`,
              padding: "10px 14px",
              textAlign: "center",
              fontSize: 14,
            }}
          >
            {msg}
          </div>
        )}

        {/* Forms */}
        <div style={{ padding: 18 }}>
          {mode === "login" ? (
            <form onSubmit={onLogin}>
              <label style={labelStyle}>Email or Username</label>
              <input
                type="text"
                placeholder="Email or Username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                style={inputStyle}
              />

              <label style={labelStyle}>Password</label>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={inputStyle}
              />

              <button type="submit" disabled={loading} style={buttonStyle(colors)}>
                {loading ? "Loading..." : "Login"}
              </button>
            </form>
          ) : (
            <form onSubmit={onRegister}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={labelStyle}>First name</label>
                  <input
                    type="text"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Last name</label>
                  <input
                    type="text"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    style={inputStyle}
                  />
                </div>
              </div>

              <label style={labelStyle}>Email</label>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
              />

              <label style={labelStyle}>Address</label>
              <input
                type="text"
                placeholder="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                style={inputStyle}
              />

              <label style={labelStyle}>Username</label>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                style={inputStyle}
              />

              <label style={labelStyle}>Password</label>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={inputStyle}
              />

              <label style={labelStyle}>Phone (optional)</label>
              <input
                type="text"
                placeholder="05X-XXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={inputStyle}
              />

              <button type="submit" disabled={loading} style={buttonStyle(colors)}>
                {loading ? "Loading..." : "Create account"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 10,
  border: "1px solid #ddd",
  outline: "none",
  background: "#fff",
};

const labelStyle = {
  display: "block",
  fontWeight: 600,
  margin: "10px 0 6px",
};

const buttonStyle = (colors) => ({
  width: "100%",
  padding: "12px 16px",
  marginTop: 14,
  border: "none",
  borderRadius: 10,
  cursor: "pointer",
  fontWeight: 700,
  background: colors.navy,
  color: "#fff",
});
