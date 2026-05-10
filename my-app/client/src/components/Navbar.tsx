"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isLoggedIn, clearToken, onAuthChange } from "@/lib/auth";
import { useCart } from "@/lib/cartState";

const categories = [
  { href: "/category/Rings", label: "Rings" },
  { href: "/category/Watches", label: "Watches" },
  { href: "/category/earring", label: "Earrings" },
  { href: "/category/sets", label: "Sets" },
  { href: "/category/Bracelets", label: "Bracelets" },
  { href: "/category/Necklaces", label: "Necklaces" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [logged, setLogged] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // ⭐

  const { totalItems } = useCart();

  useEffect(() => {
    setLogged(isLoggedIn());
    const unsub = onAuthChange(() => setLogged(isLoggedIn()));
    const onStorage = () => setLogged(isLoggedIn());

    if (typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }

    return () => {
      unsub?.();
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    };
  }, []);

  useEffect(() => {
    setLogged(isLoggedIn());
    // لما ننتقل لصفحة ثانية نسكّر منيو الموبايل
    setIsMobileMenuOpen(false);
  }, [pathname]);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (query) router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  function handleLogout() {
    clearToken();
    try {
      localStorage.removeItem("user");
    } catch {}
    setLogged(false);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50">
      {/* الشريط العلوي الداكن */}
      <div className="border-b bg-[#1E2A3A] text-white">
        <div className="mx-auto max-w-7xl h-16 px-4 md:px-6 flex items-center justify-between">
          {/* الشعار + اسم الموقع */}
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Preziosa Home" className="shrink-0">
              <Image
                src="/logo.png"
                alt="Preziosa Logo"
                width={56}
                height={56}
                className="h-12 w-12 md:h-20 md:w-20"
                priority
              />
            </Link>
            <Link
              href="/"
              className="font-sans font-bold text-lg md:text-xl tracking-wide hover:opacity-90 transition"
            >
              Preziosa
            </Link>
          </div>

          {/* الجزء اليميني – ديسكتوب */}
          <div className="ml-auto hidden md:flex items-center gap-6">
            {/* أيقونات */}
            <div className="flex items-center gap-5">
              {/* Favorites icon */}
              <button
                aria-label="Favorites"
                className="hover:opacity-90 transition"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21.364l-7.682-7.682a4.5 4.5 0 010-6.364z"
                  />
                </svg>
              </button>

              {/* Cart icon with badge */}
              <button
                className="relative hover:opacity-90 transition"
                aria-label="Cart"
                onClick={() => router.push("/checkout")}
              >
                <img src="/cart.png" alt="Cart" width={24} height={24} />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>

            {/* Auth buttons (ديسكتوب) */}
            <nav className="flex items-center gap-5">
              {logged ? (
                <>
                  <button
                    onClick={() => router.push("/profile")}
                    className="p-2 rounded-full hover:bg-white/10 transition"
                    aria-label="View Profile"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-3.31 0-6 2.69-6 6v1h12v-1c0-3.31-2.69-6-6-6z"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="rounded-md border border-white/30 px-3 py-1.5 hover:bg:white hover:bg-white hover:text-[#1E2A3A] transition"
                    aria-label="Logout"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/auth"
                  className="rounded-md border border-white/30 px-3 py-1.5 hover:bg-white hover:text-[#1E2A3A] transition"
                >
                  Log In
                </Link>
              )}
            </nav>
          </div>

          {/* الجزء اليميني – موبايل (أيقونة سلة + منيو) */}
          <div className="ml-auto flex md:hidden items-center gap-3">
            {/* cart للموبايل */}
            <button
              className="relative hover:opacity-90 transition"
              aria-label="Cart"
              onClick={() => router.push("/checkout")}
            >
              <img src="/cart.png" alt="Cart" width={22} height={22} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {/* زر منيو */}
            <button
              aria-label="Toggle menu"
              className="p-2 rounded-md hover:bg-white/10 transition"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
            >
              {/* icon simple hamburger */}
              <span className="block w-5 h-0.5 bg-white mb-1" />
              <span className="block w-5 h-0.5 bg-white mb-1" />
              <span className="block w-5 h-0.5 bg-white" />
            </button>
          </div>
        </div>

        {/* منيو الموبايل المنسدلة */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#1E2A3A]">
            <nav className="px-4 py-3 flex flex-col gap-3 text-sm">
              {logged ? (
                <>
                  <button
                    onClick={() => {
                      router.push("/profile");
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-left py-1 hover:opacity-80"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-left py-1 hover:opacity-80"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    router.push("/auth");
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-left py-1 hover:opacity-80"
                >
                  Log In
                </button>
              )}
            </nav>
          </div>
        )}
      </div>

      {/* شريط الكاتيجوري – يعمل لموبايل وكمبيوتر (مع سكرول أُفقي في الموبايل) */}
      <div className="border-t bg-[#FFE9EF]">
        <ul className="mx-auto max-w-7xl px-3 py-3 flex items-center justify-between gap-5 overflow-x-auto whitespace-nowrap text-[15px] text-[#111]">
          {categories.map((category) => (
            <li key={category.href} className="shrink-0">
              <Link
                href={category.href}
                className="hover:opacity-75 transition text-base md:text-lg font-semibold"
              >
                {category.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
