// src/lib/auth.js

// ——— helpers ———
const safeWindow = () => (typeof window !== "undefined" ? window : null);

export function setToken(token: string | null | undefined) {
  const w = safeWindow();
  if (!w) return;
  try {
    if (token) {
      w.localStorage.setItem("token", token);
    } else {
      w.localStorage.removeItem("token");
    }
  } finally {
    w.dispatchEvent(new Event("auth-change"));
  }
}

export function clearToken() {
  const w = safeWindow();
  if (!w) return;
  try {
    w.localStorage.removeItem("token");
    w.localStorage.removeItem("user");
  } finally {
    w.dispatchEvent(new Event("auth-change"));
  }
}

export function isLoggedIn() {
  const w = safeWindow();
  if (!w) return false;
  const token = w.localStorage.getItem("token");
  const user  = w.localStorage.getItem("user");
  return !!(token || user);
}

export function getUser() {
  const w = safeWindow();
  if (!w) return null;
  try {
    const raw = w.localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}


 
export function onAuthChange(cb = () => {}) {
  const w = safeWindow();
  if (!w) return () => {}; 

  const handler = () => {
    try {
      if (typeof cb === "function") cb();
    } catch (e) {
      console.error("onAuthChange callback error:", e);
    }
  };

  w.addEventListener("auth-change", handler);
  w.addEventListener("storage", handler);

  // رجّعي unsubscribe
  return () => {
    w.removeEventListener("auth-change", handler);
    w.removeEventListener("storage", handler);
  };
}
