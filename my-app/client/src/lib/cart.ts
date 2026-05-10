// src/lib/cart.ts
"use client";

// إنشاء / قراءة guestId
function getOrCreateGuestId(): string {
  if (typeof window === "undefined") return "guest-ssr";

  let guestId = localStorage.getItem("guestId");
  if (!guestId) {
    guestId = "guest-" + Math.random().toString(36).substring(2, 10);
    localStorage.setItem("guestId", guestId);
  }
  return guestId;
}

const API_BASE = "http://localhost:5000";

// 🔹 إرجاع عربة المستخدم / الضيف
export async function getCart() {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const guestId =
    typeof window !== "undefined" ? localStorage.getItem("guestId") : null;

  let url = `${API_BASE}/api/carts`;
  if (!token && guestId) {
    url += `?guestId=${guestId}`;
  }

  const res = await fetch(url, {
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    cache: "no-store",
  });

  const data = await res.json();
  if (!data.success) {
    throw new Error(data.message || "Error fetching cart");
  }
  return data.cart;
}

export async function addToCart(itemId: string) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const body: any = { itemId };

  if (!token) {
    body.guestId = getOrCreateGuestId();
  }

  const res = await fetch(`${API_BASE}/api/carts/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!data.success) {
    throw new Error(data.message || "Error adding item to cart");
  }

  return data.cart;
}
