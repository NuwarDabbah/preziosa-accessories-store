"use client";

import { useEffect, useState, FormEvent } from "react";

const API_BASE = "http://localhost:5000"; // backend base URL

// ===== Types =====
interface ItemPopulated {
  _id?: string;
  itemCode?: string;
  coverImage?: string;
  price?: number;
}

interface CartItem {
  _id: string;
  item?: ItemPopulated;
  quantity: number;
  price: number;
}

interface Cart {
  _id: string;
  user?: string;
  guestId?: string;
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
}

interface ApiCartResponse {
  success: boolean;
  message?: string;
  cart: Cart;
}

interface ApiOrderResponse {
  success: boolean;
  message?: string;
  order: {
    _id: string;
    total_price?: number;
    city?: string;
    street?: string;
    payment?: string;
    delivery_way?: string;
    last_visa_number?: string;
  };
}

// ===== Helpers =====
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

export default function CheckoutPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loadingCart, setLoadingCart] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // form fields
  const [city, setCity] = useState<string>("");
  const [street, setStreet] = useState<string>("");
  const [deliveryWay, setDeliveryWay] = useState<"delivery" | "pickup">(
    "delivery"
  );
  const [cardNumber, setCardNumber] = useState<string>("");

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // ===== 1) Fetch cart =====
  useEffect(() => {
    const token = getToken();
    const guestId = token ? null : getOrCreateGuestId();

    if (!token && !guestId) {
      setError("Cannot determine user or guest in the browser.");
      setLoadingCart(false);
      return;
    }

    async function fetchCartForUser(authToken: string) {
      try {
        setLoadingCart(true);
        setError(null);

        const res = await fetch(`${API_BASE}/api/carts`, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });

        const data: ApiCartResponse = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch cart.");
        }

        setCart(data.cart);
      } catch (err: unknown) {
        console.error("Error fetching cart (user):", err);
        if (err instanceof Error) setError(err.message);
        else setError("Error fetching cart.");
      } finally {
        setLoadingCart(false);
      }
    }

    async function fetchCartForGuest(guestIdParam: string) {
      try {
        setLoadingCart(true);
        setError(null);

        const res = await fetch(
          `${API_BASE}/api/carts?guestId=${encodeURIComponent(guestIdParam)}`
        );

        const data: ApiCartResponse = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch cart.");
        }

        setCart(data.cart);
      } catch (err: unknown) {
        console.error("Error fetching cart (guest):", err);
        if (err instanceof Error) setError(err.message);
        else setError("Error fetching cart.");
      } finally {
        setLoadingCart(false);
      }
    }

    if (token) {
      fetchCartForUser(token);
    } else if (guestId) {
      fetchCartForGuest(guestId);
    }
  }, []);

  // ===== 2) Submit order =====
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setOrderError(null);
    setOrderSuccess(null);

    const token = getToken();
    const guestId = token ? null : getOrCreateGuestId();

    if (!token && !guestId) {
      setOrderError("Unable to detect user or guest.");
      return;
    }

    if (!cart || !cart.items || cart.items.length === 0) {
      setOrderError("Cart is empty. Cannot place an order.");
      return;
    }

    if (!city || !street || !cardNumber) {
      setOrderError("Please fill in all required fields.");
      return;
    }

    try {
      setSubmitting(true);

      const body: Record<string, unknown> = {
        city,
        street,
        payment: "visa",
        delivery_way: deliveryWay,
        cardNumber,
      };

      if (!token && guestId) {
        body.guestId = guestId;
      }

      const res = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      });

      const data: ApiOrderResponse = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to create order.");
      }

      setOrderSuccess(
        `🎉 Thank you for shopping with us! Your order has been placed successfully. Your Order ID is: ${data.order._id}`
      );

      setCart((prev) =>
        prev
          ? {
              ...prev,
              items: [],
              totalAmount: 0,
              totalItems: 0,
            }
          : prev
      );

      setCardNumber("");
    } catch (err: unknown) {
      console.error("Error creating order:", err);
      if (err instanceof Error) {
        setOrderError(err.message);
      } else {
        setOrderError("An error occurred while creating the order.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-500 mb-6">
          Review your cart and enter your details to complete the purchase.
        </p>

        {loadingCart && <p className="text-sm text-slate-600 mb-4">Loading cart...</p>}

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Error: {error}
          </div>
        )}

        {cart && !loadingCart && (
          <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
            {/* --- CART SUMMARY --- */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 md:p-6">
              <h2 className="text-lg md:text-xl font-semibold mb-3 text-slate-900">
                Cart Summary
              </h2>

              {cart.items.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Your cart is currently empty.
                </p>
              ) : (
                <>
                  <div className="space-y-3">
                    {cart.items.map((cartItem) => {
                      const imageSrc =
                        cartItem.item?.coverImage || "/placeholder-image.png";
                      const itemCode = cartItem.item?.itemCode || "Item";
                      const lineTotal =
                        Number(cartItem.price) * Number(cartItem.quantity);

                      return (
                        <div
                          key={cartItem._id}
                          className="flex items-center gap-4 py-3 border-b border-slate-100 last:border-b-0"
                        >
                          <button
                            type="button"
                            className="w-16 h-16 rounded-lg overflow-hidden bg-slate-50 border border-slate-200"
                            onClick={() => setSelectedImage(imageSrc)}
                          >
                            <img
                              src={imageSrc}
                              alt={itemCode}
                              className="w-full h-full object-cover"
                            />
                          </button>

                          <div className="flex-1">
                            <div className="font-medium text-slate-900 text-sm md:text-base">
                              {itemCode}
                            </div>
                            <div className="text-slate-500 text-xs md:text-sm">
                              Quantity: {cartItem.quantity}
                            </div>
                          </div>

                          <div className="font-semibold text-slate-900 text-sm md:text-base">
                            ₪ {lineTotal}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex justify-between font-semibold text-slate-900">
                    <span>Total:</span>
                    <span>₪ {cart.totalAmount}</span>
                  </div>
                </>
              )}
            </section>

            {/* --- FORM --- */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 md:p-6">
              <h2 className="text-lg md:text-xl font-semibold mb-3 text-slate-900">
                Shipping & Payment
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm md:text-base focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Street</label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm md:text-base focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">
                    Delivery Method
                  </label>
                  <select
                    value={deliveryWay}
                    onChange={(e) =>
                      setDeliveryWay(e.target.value as "delivery" | "pickup")
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 bg-white text-sm md:text-base focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                  >
                    <option value="delivery">Home Delivery</option>
                    <option value="pickup">Pickup from Store</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">
                    Visa Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm md:text-base focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                  />
                </div>

                {orderError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {orderError}
                  </div>
                )}

                {orderSuccess && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {orderSuccess}
                  </div>
                )}

                {/* ⭐ UPDATED BUTTON ⭐ */}
                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting || !cart || cart.items.length === 0}
                    className="
                      inline-flex items-center justify-center 
                      px-8 py-3 
                      rounded-full 
                      bg-[#1E2A3A] 
                      text-[#FF9AC4] 
                      text-sm md:text-base font-semibold 
                      shadow-md shadow-[#1E2A3A]/30 
                      hover:bg-[#1E2A3A]
                      hover:text-[#ffcbe1]
                      transition 
                      disabled:opacity-60 disabled:cursor-not-allowed
                    "
                  >
                    {submitting ? "Processing..." : "Complete Purchase"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
      
      
      {/* IMAGE POPUP */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="bg-white p-2 rounded-lg max-w-3xl max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage}
              alt="Product"
              className="max-w-full max-h-[75vh] object-contain"
            />
          </div>
        </div>
      )}
    </main>
  );
}
