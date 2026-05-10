"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isLoggedIn } from "@/lib/auth";
import OrderHistory from "@/components/OrderHistory"; // <-- ensure this path matches your file

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push("/auth?mode=login");
      return;
    }

    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem("user");
      }
    }
  }, [router]);

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFE9EF] via-[#fafafa] to-[#e3ebff] px-4">
        <p className="text-lg text-gray-700 font-medium">
          Loading your profile...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#FFE9EF] via-[#fafafa] to-[#e3ebff] py-10 px-4">
      <div className="mx-auto max-w-6xl flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* Profile card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md border border-pink-200">
          <h1 className="text-2xl font-bold text-center text-[#1E2A3A] mb-6">
            Welcome, {user.username || user.first_name} 👋
          </h1>

          <div className="space-y-3 text-gray-700 text-sm md:text-base">
            <p>
              <strong className="text-[#1E2A3A]">Full Name:</strong>{" "}
              {user.first_name} {user.last_name}
            </p>
            <p>
              <strong className="text-[#1E2A3A]">Email:</strong> {user.email}
            </p>
            <p>
              <strong className="text-[#1E2A3A]">Address:</strong>{" "}
              {user.address}
            </p>
            {user.phone && (
              <p>
                <strong className="text-[#1E2A3A]">Phone:</strong>{" "}
                {user.phone}
              </p>
            )}
          </div>
        </div>

        {/* Order history section */}
        <section className="w-full max-w-3xl lg:flex-1">
          <div className="mb-3">
            <h2 className="text-xl font-semibold text-[#1E2A3A]">
              Your Orders
            </h2>
            <p className="text-sm text-gray-500">
              Track and review your previous purchases.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-4 md:p-6">
            <OrderHistory />
          </div>
        </section>
      </div>
    </main>
  );
}
