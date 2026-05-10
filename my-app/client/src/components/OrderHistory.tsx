"use client";

import { useEffect, useState } from "react";

const API =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api";

const money = (n: number) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(n);

const when = (iso?: string) =>
  iso ? new Date(iso).toLocaleString() : "";

// -------- Types (مرنة شوي عشان item_id ممكن يكون null أو مجرد id) --------

type OrderItem = {
  _id: string;
  item_id: any; // ممكن يكون object مع coverImage, itemCode أو string أو null
  quantity: number;
};

type Order = {
  _id: string;
  user_id?: string;
  guestId?: string;
  cart_id: string;
  total_price: number;
  city: string;
  street: string;
  payment: string; // "visa"
  delivery_way: string; // "delivery"
  last_visa_number: string;
  order_date: string;
  items: OrderItem[];
};

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setMsg(null);

        if (typeof window === "undefined") return;

        const token =
          localStorage.getItem("auth_token") ||
          localStorage.getItem("token");

        if (!token) {
          if (alive) {
            setOrders([]);
            setLoading(false);
          }
          return;
        }

        const res = await fetch(`${API}/orders/my`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        const data = await res.json().catch(() => null);

        if (!res.ok || !data || data.success === false) {
          throw new Error(data?.message || "Failed to load orders.");
        }

        const list: Order[] = data.orders || [];
        if (alive) setOrders(list);
      } catch (e: any) {
        if (alive)
          setMsg(e?.message || "Network error while loading orders.");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  // ---------- حالات التحميل / الأخطاء / عدم وجود طلبات ----------

  if (loading)
    return (
      <div className="rounded-2xl p-6 bg-white border shadow-sm">
        Loading orders…
      </div>
    );

  if (msg)
    return (
      <div className="rounded-2xl p-6 bg-rose-50 border border-rose-200 text-rose-700">
        {msg}
      </div>
    );

  if (!orders.length)
    return (
      <div className="rounded-2xl p-6 bg-white border shadow-sm">
        No previous orders yet.
      </div>
    );

  // دالة صغيرة عشان ترجع بيانات آمنة للمنتج
  function getItemData(it: OrderItem) {
    const p = it.item_id;

    if (p && typeof p === "object") {
      return {
        label: p.itemCode || "Item",
        image: p.coverImage || "",
        price: typeof p.price === "number" ? p.price : 0,
      };
    }

    // fallback لو المنتج مش متبوبليت أو null
    return {
      label: "Item no longer available",
      image: "",
      price: 0,
    };
  }

  // ---------------- UI الرئيسي لعرض الطلبات (read-only) ----------------

  return (
    <div className="w-full max-w-3xl">
      <h2 className="text-xl font-bold mb-3">Previous Orders</h2>

      <ul className="space-y-3">
        {orders.map((o) => {
          const expanded = expandedId === o._id;

          // أول منتج valid لعنوان الطلب
          const firstItem = o.items[0];
          const firstData = firstItem ? getItemData(firstItem) : null;

          return (
            <li key={o._id}>
              <div
                className="rounded-2xl bg-white border shadow-sm p-4 cursor-pointer transition hover:shadow-md"
                onClick={() =>
                  setExpandedId(expanded ? null : o._id)
                }
              >
                {/* السطر العلوي لكل طلب */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="font-semibold">
                      #{o._id.slice(-6)}
                    </div>

                    <div className="text-xs px-2 py-1 rounded-xl bg-emerald-100 text-emerald-800 font-semibold">
                      {o.payment === "visa" ? "Paid" : "Pending"}
                    </div>

                    <div className="text-sm text-gray-600 truncate">
                      {(firstData?.label ?? "Order")} •{" "}
                      {o.items.length} item(s)
                    </div>
                  </div>

                  <div className="text-right text-sm text-gray-700">
                    <div>{when(o.order_date)}</div>
                    <div className="font-semibold text-[#1E2A3A]">
                      {money(o.total_price)}
                    </div>
                  </div>
                </div>

                {/* التفاصيل عند التوسيع */}
                {expanded && (
                  <div className="mt-3 border-t pt-3 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3 text-sm text-gray-600">
                      <div>
                        <b>Address:</b> {o.city}, {o.street}
                      </div>
                      <div>
                        <b>Delivery:</b> {o.delivery_way}
                      </div>
                      <div>
                        <b>Payment:</b> {o.payment}
                        {o.last_visa_number
                          ? ` • **** ${o.last_visa_number}`
                          : ""}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {o.items.map((it) => {
                        const data = getItemData(it);

                        return (
                          <div
                            key={it._id}
                            className="flex items-center gap-3 border rounded-xl p-2"
                          >
                            {data.image ? (
                              <img
                                src={data.image}
                                alt={data.label}
                                className="w-12 h-12 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-500">
                                N/A
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-medium truncate">
                                {data.label}
                              </div>
                              <div className="text-sm text-gray-600">
                                {data.price
                                  ? `${money(
                                      data.price
                                    )} × ${it.quantity}`
                                  : `Quantity: ${it.quantity}`}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
