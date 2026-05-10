// src/app/shop/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductPopup from "@/components/ProductPopup";

type MItem = {
  _id: string;
  itemCode: string;
  coverImage: string;
  price: number;
  category?: string | { _id: string; name: string };
  inStock?: boolean;
  amount?: number;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api";

// ===== helpers =====
function getOrCreateGuestId(): string | null {
  if (typeof window === "undefined") return null;

  let guestId = localStorage.getItem("guestId");
  if (!guestId) {
    guestId = "guest-" + Date.now() + "-" + Math.floor(Math.random() * 100000);
    localStorage.setItem("guestId", guestId);
  }
  return guestId;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export default function ShopPage() {
  const [items, setItems] = useState<MItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [selected, setSelected] = useState<MItem | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cartMsg, setCartMsg] = useState<string | null>(null);

  const router = useRouter();

  // ===== تحميل المنتجات =====
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/items/getItems`, {
          cache: "no-store",
        });
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(`Fetch failed ${res.status}: ${txt}`);
        }
        const data = await res.json();
        if (mounted) setItems(Array.isArray(data) ? data : []);
      } catch (e: any) {
        if (mounted) setErr(e?.message || "Failed to load items");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // ===== Add to cart =====
  async function handleAddToCart(i: MItem) {
    try {
      setCartMsg(null);

      const token = getToken();
      const guestId = token ? null : getOrCreateGuestId();

      if (!token && !guestId) {
        setCartMsg("Cannot determine user or guest.");
        return;
      }

      const body: any = { itemId: i._id };
      if (!token && guestId) {
        body.guestId = guestId;
      }

      const res = await fetch(`${API_BASE}/carts/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to add item to cart.");
      }

      setCartMsg("Item added to cart.");
      console.log("🛒 Add to cart OK:", data.cart);
      setSelected(null);
    } catch (e: any) {
      console.error("Add to cart error:", e);
      setCartMsg(e?.message || "Error adding item to cart.");
    }
  }

  function handleToggleFav(i: MItem) {
    setFavorites((prev) =>
      prev.includes(i._id)
        ? prev.filter((id) => id !== i._id)
        : [...prev, i._id]
    );
  }

  // ===== حالات التحميل / الخطأ =====
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <p className="text-slate-500 text-sm md:text-base">
          Loading beautiful pieces for you...
        </p>
      </main>
    );
  }

  if (err) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 text-center">
          {err}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="mx-auto max-w-7xl">
        <section className="mb-6 text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Find Your Style
          </h1>
          <p className="mt-1 text-sm md:text-base text-slate-500">
            Discover our latest collection of precious jewelry pieces.
          </p>
        </section>

        {cartMsg && (
          <div className="mb-5 flex justify-center">
            <div className="px-4 py-2 rounded-full bg-[#FFE9EF] text-[#B83268] text-xs md:text-sm font-medium shadow-sm">
              {cartMsg}
            </div>
          </div>
        )}

        {items.length ? (
          <section>
            <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 place-items-stretch">
              {items.map((p) => (
                <ProductCard
                  key={p._id}
                  p={{
                    _id: p._id,
                    itemCode: p.itemCode,
                    coverImage: p.coverImage,
                    price: p.price,
                    amount: p.amount ?? 0,
                    inStock: p.inStock ?? true,
                    category:
                      typeof p.category === "object"
                        ? { name: (p.category as any)?.name ?? "" }
                        : { name: (p.category as any) ?? "" },
                  }}
                  onPreview={(prod) =>
                    setSelected({
                      ...prod,
                      category:
                        typeof prod.category === "object" &&
                        prod.category !== null
                          ? {
                              _id: (prod.category as any)._id ?? "",
                              name: (prod.category as any).name ?? "",
                            }
                          : prod.category,
                    })
                  }
                  isFav={favorites.includes(p._id)}
                  onToggleFav={() => handleToggleFav(p)}
                />
              ))}
            </div>
          </section>
        ) : (
          <p className="text-center text-slate-500">
            There are no products available at the moment.
          </p>
        )}

        <div className="mt-10 flex justify-center">
          <button
            onClick={() => router.push("/checkout")}
            className="
              inline-flex items-center justify-center
              px-10 py-3
              rounded-full
              bg-[#1E2A3A]
              text-[#FF9AC4]
              text-sm md:text-base font-semibold
              shadow-md shadow-[#1E2A3A]/30
              hover:bg-[#141d2a]
              hover:text-[#ffcbe1]
              transition
            "
          >
            Go to Checkout
          </button>
        </div>
      </div>

      {/* Popup */}
      <ProductPopup
        open={!!selected}
        item={
          selected
            ? {
                id: selected._id,
                itemCode: selected.itemCode,
                coverImage: selected.coverImage,
                price: selected.price,
                category:
                  typeof selected.category === "object" &&
                  selected.category !== null
                    ? (selected.category as { name?: string }).name ?? ""
                    : (selected.category as string) ?? "",
                inStock: selected.amount,
              }
            : null
        }
        isFav={selected ? favorites.includes(selected._id) : false}
        onClose={() => setSelected(null)}
        onAddToCart={(i) =>
          handleAddToCart({ ...(i as any), _id: (i as any).id })
        }
        onToggleFav={(i) =>
          handleToggleFav({ ...(i as any), _id: (i as any).id })
        }
      />
    </main>
  );
}
