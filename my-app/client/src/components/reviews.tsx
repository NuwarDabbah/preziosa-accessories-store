"use client";

import React, { useEffect, useState } from "react";

type Review = {
  id?: string;
  userName: string;
  comment: string;
  rating: number;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api";

export default function Reviews() {
  const [start, setStart] = useState<number>(0);
  const [itemsPerView, setItemsPerView] = useState<number>(4);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch reviews from backend
  useEffect(() => {
    async function loadReviews() {
      try {
        const res = await fetch(`${API_BASE}/reviews`);
        if (!res.ok) {
          throw new Error("Failed to fetch reviews");
        }
        const data = await res.json();
        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error loading reviews:", err);
      } finally {
        setLoading(false);
      }
    }

    loadReviews();
  }, []);

  // Responsive itemsPerView logic
  useEffect(() => {
    function compute() {
      const w = window.innerWidth;
      if (w < 640) setItemsPerView(1);
      else if (w < 1024) setItemsPerView(2);
      else if (w < 1280) setItemsPerView(3);
      else setItemsPerView(4);
    }

    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  function prev() {
    if (reviews.length === 0) return;
    setStart((s) => (s - 1 + reviews.length) % reviews.length);
  }

  function next() {
    if (reviews.length === 0) return;
    setStart((s) => (s + 1) % reviews.length);
  }

  const visible: Review[] =
    reviews.length === 0
      ? []
      : Array.from({ length: Math.min(itemsPerView, reviews.length) }, (_, i) => {
          const idx = (start + i) % reviews.length;
          return reviews[idx];
        });

  return (
    <div className="relative bg-[#f1efef] py-12">
      <h2 className="text-4xl font-bold text-center text-[#1E2A3A] mb-10">
        Customer Reviews
      </h2>

      {loading && (
        <p className="text-center text-gray-600">Loading reviews...</p>
      )}

      {!loading && reviews.length === 0 && (
        <p className="text-center text-gray-600">No reviews yet.</p>
      )}

      {!loading && reviews.length > 0 && (
        <>
          {/* arrows */}
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-[#FFD700] text-white w-10 h-10 rounded-full shadow-md hover:bg-yellow-500 transition z-10"
            aria-label="Previous reviews"
          >
            ‹
          </button>

          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-[#FFD700] text-white w-10 h-10 rounded-full shadow-md hover:bg-yellow-500 transition z-10"
            aria-label="Next reviews"
          >
            ›
          </button>

          {/* cards */}
          <div className="max-w-7xl mx-auto px-4 overflow-hidden">
            <div
              className="grid gap-6 transition-all duration-300"
              style={{
                gridTemplateColumns: `repeat(${Math.min(
                  itemsPerView,
                  reviews.length
                )}, minmax(0, 1fr))`,
              }}
            >
              {visible.map((customer, i) => (
                <div
                  key={customer.id ?? `${start}-${i}-${customer.userName}`}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition p-6 flex flex-col justify-between"
                >
                  <h3 className="text-lg font-semibold text-[#1E2A3A] mb-3">
                    {customer.userName}
                  </h3>

                  <p className="text-gray-700 text-base leading-relaxed mb-4">
                    "{customer.comment}"
                  </p>

                  <div className="flex items-center justify-between mt-auto">
                    <p className="text-[#FFD700] font-medium">
                      {"⭐".repeat(customer.rating)}
                      <span className="text-gray-600 text-sm">
                        {" "}
                        ({customer.rating} / 5)
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* dots */}
          <div className="mt-6 flex justify-center gap-1">
            {reviews.map((_, i) => (
              <span
                key={i}
                className={`h-2 w-2 rounded-full ${
                  i === start ? "bg-[#FFD700]" : "bg-gray-300"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
