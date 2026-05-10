// src/app/category/[slug]/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductPopup from "@/components/ProductPopup";

export const dynamic = "force-dynamic";

type MItem = {
  _id: string;
  itemCode: string;
  coverImage: string;
  price: number;
  category?: string | { _id?: string; name?: string };
  inStock?: boolean;
  amount?: number;
};

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api";

/* تحويل الـ slug → اسم الكاتيجوري في الداتا */
function mapSlugToCategoryName(slug: string): string {
  const s = slug.trim().toLowerCase();
  const map: Record<string, string> = {
    rings: "Rings",
    watches: "Watches",
    bracelets: "Bracelets",
    necklaces: "Necklaces",
    earring: "earring",
    earrings: "earring",
    sets: "sets",
  };
  return map[s] ?? slug;
}

async function fetchAllItems(): Promise<MItem[]> {
  try {
    const res = await fetch(`${API}/items`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    if (Array.isArray(data)) return data;
    if (data?.items) return data.items;
    return [];
  } catch {
    return [];
  }
}

/* Guest or user helpers */
function getOrCreateGuestId(): string | null {
  if (typeof window === "undefined") return null;

  let guest = localStorage.getItem("guestId");
  if (!guest) {
    guest = "guest-" + Date.now() + "-" + Math.floor(Math.random() * 99999);
    localStorage.setItem("guestId", guest);
  }
  return guest;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();

  const [items, setItems] = useState<MItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [selected, setSelected] = useState<MItem | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cartMsg, setCartMsg] = useState<string | null>(null);

  /* تحميل العناصر حسب الكاتيجوري */
  useEffect(() => {
    if (!slug) return;
    let alive = true;

    (async () => {
      try {
        setErr(null);
        setLoading(true);

        const all = await fetchAllItems();
        const targetName = mapSlugToCategoryName(String(slug));

        const filtered = all.filter((it) => {
          const cat =
            typeof it.category === "object" ? it.category?.name : it.category;
          return cat?.toLowerCase() === targetName.toLowerCase();
        });

        if (alive) setItems(filtered);
        if (alive && filtered.length === 0)
          setErr("لا يوجد منتجات لهذه الفئة.");
      } catch (e: any) {
        if (alive) setErr(e?.message || "Error loading category.");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [slug]);

  /* إضافة للعربة */
  async function handleAddToCart(i: MItem) {
    try {
      setCartMsg(null);

      const token = getToken();
      const guestId = !token ? getOrCreateGuestId() : null;

      const body: any = { itemId: i._id };
      if (!token && guestId) body.guestId = guestId;

      const res = await fetch(`${API}/carts/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok || !data.success)
        throw new Error(data.message || "Error adding item");

      setCartMsg("Item added to cart ✓");
      setSelected(null);
    } catch (e: any) {
      setCartMsg(e?.message || "Error adding item");
    }
  }

  function handleToggleFav(p: MItem) {
    setFavorites((prev) =>
      prev.includes(p._id) ? prev.filter((id) => id !== p._id) : [...prev, p._id]
    );
  }

  // عنوان الكاتيجوري من الـ slug
  const title = String(slug || "")
    .replace(/-/g, " ")
    .toLowerCase();

  // حالة التحميل
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <p className="text-slate-500 text-sm md:text-base">
          Loading category items...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="mx-auto max-w-7xl">
        {/* عنوان القسم */}
        <section className="mb-4 md:mb-6">
          <h1 className="text-2xl md:text-3xl font-bold capitalize text-slate-900">
            {title}
          </h1>
          <p className="mt-1 text-sm md:text-base text-slate-500">
            Explore our {title} collection and find your perfect piece.
          </p>
        </section>

        {/* رسالة الكارت */}
        {cartMsg && (
          <div className="mb-5 flex justify-start">
            <div className="px-4 py-2 rounded-full bg-[#FFE9EF] text-[#B83268] text-xs md:text-sm font-medium shadow-sm">
              {cartMsg}
            </div>
          </div>
        )}

        {/* رسالة الخطأ */}
        {err && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">
            {err}
          </div>
        )}

        {/* المنتجات */}
        {items.length === 0 && !err ? (
          <p className="text-center text-slate-500">
            No items found in this category.
          </p>
        ) : null}

        {items.length > 0 && (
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
                        ? { name: p.category?.name ?? "" }
                        : { name: p.category ?? "" },
                  }}
                  onPreview={() => setSelected(p)}
                  isFav={favorites.includes(p._id)}
                  onToggleFav={() => handleToggleFav(p)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* POPUP */}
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
                  typeof selected.category === "object"
                    ? selected.category?.name ?? ""
                    : selected.category ?? "",
                inStock: selected.amount ?? 0,
              }
            : null
        }
        isFav={selected ? favorites.includes(selected._id) : false}
        onClose={() => setSelected(null)}
        onAddToCart={(i) =>
          handleAddToCart({ ...(selected as any), _id: i.id })
        }
        onToggleFav={(i) =>
          handleToggleFav({ ...(selected as any), _id: i.id })
        }
      />
      <div className="mt-10 flex justify-center">
          <button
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
    </main>
  );
}
