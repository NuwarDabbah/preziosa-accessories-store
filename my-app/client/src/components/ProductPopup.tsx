// src/components/ProductPopup.tsx
"use client";

import { useEffect } from "react";
import { Heart } from "lucide-react";

type Item = {
  id: string;
  itemCode: string;
  coverImage: string;
  price: number;
  category?: string;
  inStock?: number; // مخزون; نستخدمه لعرض "Last pieces"
  isNew?: boolean;
  promoText?: string;
};

type Props = {
  open: boolean;
  item: Item | null;
  isFav?: boolean;
  onClose: () => void;
  onAddToCart?: (item: Item) => void;
  onToggleFav?: (item: Item) => void;
};

export default function ProductPopup({
  open,
  item,
  isFav = false,
  onClose,
  onAddToCart,
  onToggleFav,
}: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKey);
    } else {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !item) return null;

  const outOfStock =
    typeof item.inStock === "number" && item.inStock <= 0;

  return (
    <>
      {/* backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm animate-fadeIn"
      />

      {/* container */}
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-[101] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-zoomIn"
        >
          {/* X close (top-right) */}
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold shadow hover:bg-white"
          >
            ✕
          </button>

          {/* IMAGE AREA */}
          <div className="relative bg-white flex items-center justify-center">
            {item.isNew && (
              <div className="absolute right-3 top-3 rounded-full bg-black text-white text-xs px-3 py-1">
                New
              </div>
            )}

            <img
              src={item.coverImage}
              alt={item.itemCode}
              className="max-h-[70vh] w-full object-contain"
            />

            {item.promoText && (
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-black text-white text-sm font-semibold flex items-center justify-center tracking-wide">
                {item.promoText}
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="p-5 border-t bg-white">
            <div className="mb-3">
              {item.category && (
                <p className="text-sm text-gray-500">{item.category}</p>
              )}
              <h3 className="text-lg font-semibold text-[#1E2A3A]">
                {item.itemCode}
              </h3>
              {typeof item.inStock === "number" && item.inStock > 0 && item.inStock <= 5 && (
                <p className="text-sm mt-1 text-red-600 font-semibold">
                  Last pieces: {item.inStock}
                </p>
              )}
              {outOfStock && (
                <p className="text-sm mt-1 text-red-600 font-semibold">
                  Out of stock
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="text-2xl font-bold text-[#1E2A3A]">
                ₪{item.price.toFixed(2)}
              </div>

              <div className="ml-auto flex items-center gap-3">
                {/* Add to cart */}
                <button
                  onClick={() => !outOfStock && onAddToCart?.(item)}
                  disabled={outOfStock || !onAddToCart}
                  className={`rounded-full px-5 py-2.5 font-medium text-white transition ${
                    outOfStock || !onAddToCart
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-[#1E2A3A] hover:shadow-[0_0_8px_rgba(30,42,58,0.35)]"
                  }`}
                >
                  {outOfStock ? "Not available" : "Add to cart"}
                </button>

                {/* Favorite */}
                <button
                  onClick={() => onToggleFav?.(item)}
                  aria-label="Add to favorites"
                  className={`rounded-full px-4 py-2.5 border transition
                    ${
                      isFav
                        ? "bg-[#d296a6] text-[#1E2A3A] hover:bg-[#1E2A3A] hover:text-white"
                        : "bg-[#FFE9EF] text-[#1E2A3A] hover:bg-[#1E2A3A] hover:text-white"
                    }`}
                >
                  <Heart
                    className={`h-5 w-5 ${
                      isFav
                        ? "fill-[#ffffff] text-[#f0e5e5]"
                        : "fill-[#ece4e6] text-[#d296a6]"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* animations */}
      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes zoomIn {
          0% {
            opacity: 0;
            transform: scale(0.92);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.28s ease forwards;
        }
        .animate-zoomIn {
          animation: zoomIn 0.32s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }
      `}</style>
    </>
  );
}

