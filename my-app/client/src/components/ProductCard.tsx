// src/components/ProductCard.tsx
"use client";
import { useState } from "react";
import { ShoppingCart, Heart } from "lucide-react";
import { addToCart } from "@/lib/cart";

type Product = {
  _id: string;
  itemCode: string;
  coverImage: string;
  price: number;
  amount: number;
  inStock: boolean;
  category?: { name: string };
};

type Props = {
  p: Product;
  onPreview: (p: Product) => void;
  isFav?: boolean;
  onToggleFav?: (p: Product) => void;
};

export default function ProductCard({ p, onPreview, isFav, onToggleFav }: Props) {
  const [fav, setFav] = useState(!!isFav);
  const [adding, setAdding] = useState(false);
  const [msg, setMsg] = useState<null | { type: "ok" | "err"; text: string }>(
    null
  );

  const low = p.inStock && p.amount > 0 && p.amount < 5;

  const handleAddToCart = async () => {
    if (!p.inStock || adding) return;

    try {
      setAdding(true);
      setMsg(null);
      await addToCart(p._id); 
      setMsg({ type: "ok", text: "Added to cart ✔" });

      setTimeout(() => setMsg(null), 2000);
    } catch (err: any) {
      setMsg({ type: "err", text: err?.message || "Error adding to cart" });
      setTimeout(() => setMsg(null), 2500);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group flex flex-col rounded-xl bg-white/60 p-4 shadow-sm hover:shadow-md transition">
      {/* Image */}
      <button
        type="button"
        onClick={() => onPreview(p)}
        className="h-48 w-full overflow-hidden rounded-md bg-[#232228] flex items-center justify-center cursor-pointer"
        aria-label={`Preview ${p.itemCode}`}
      >
        <img
          src={p.coverImage}
          alt={p.itemCode}
          className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </button>

      {/* Info */}
      <div className="mt-3 flex-1">
        <p className="text-sm text-[#1E2A3A]/80">{p.category?.name ?? "—"}</p>
        <p className="text-lg font-semibold text-[#1E2A3A] mt-0.5">
          ₪{p.price}
        </p>

        {low && (
          <p className="text-sm mt-1 text-red-600 font-semibold">
            Last pieces: {p.amount}
          </p>
        )}
        {!p.inStock && (
          <p className="text-sm mt-1 text-gray-500 font-semibold">
            Out of stock
          </p>
        )}
      </div>

      {/* Buttons */}
      <div className="mt-4 flex items-center justify-between">
        {/* Add to cart */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!p.inStock || adding}
          className={`rounded-full p-2 transition flex items-center justify-center
            ${
              p.inStock
                ? "bg-[#1E2A3A] text-white hover:bg-[#1B2533]"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            } ${adding ? "opacity-70 cursor-wait" : ""}`}
          aria-label="Add to cart"
        >
          {adding ? (
            <span className="text-xs px-1">...</span>
          ) : (
            <ShoppingCart className="h-5 w-5" />
          )}
        </button>

        {/* Favorite */}
        <button
          type="button"
          onClick={() => {
            setFav((f) => !f);
            onToggleFav?.(p);
          }}
          className={`transition border rounded-xl px-3 py-2 
            ${
              fav
                ? "bg-[#d296a6] text-[#1E2A3A] hover:bg-[#1E2A3A] hover:text-white hover:shadow-[0_0_8px_rgba(30,42,58,0.4)]"
                : "bg-[#FFE9EF] text-gray-600 hover:bg-[#1E2A3A] hover:text-white hover:shadow-[0_0_8px_rgba(30,42,58,0.4)]"
            }`}
          aria-label="Add to favorites"
        >
          <Heart
            className={`h-5 w-5 ${
              fav
                ? "fill-[#1E2A3A] text-[#1E2A3A]"
                : "fill-[#d296a6] text-[#d296a6]"
            }`}
          />
        </button>
      </div>

      {/* Small status message under buttons */}
      {msg && (
        <p
          className={`mt-2 text-xs ${
            msg.type === "ok" ? "text-green-600" : "text-red-600"
          }`}
        >
          {msg.text}
        </p>
      )}
    </div>
  );
}
