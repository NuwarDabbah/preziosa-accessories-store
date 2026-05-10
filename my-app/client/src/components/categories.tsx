import Link from "next/link";

function Categories() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      {/* כותרת */}
      <p className="text-center text-2xl font-bold mb-6">Shop by Category</p>

      {/* רשת קטגוריות */}
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 place-items-center text-center">

        {/* Rings */}
        <li>
          <Link href="/category/Rings" className="flex flex-col items-center rounded-xl bg-white/60 p-4 shadow-sm hover:shadow-md transition">
            <div className="h-40 w-40 overflow-hidden rounded-lg bg-[#FFE9EF]">
              <img src="/rings.png" alt="Rings" className="h-full w-full object-cover" />
            </div>
            <p className="mt-3 text-xl font-semibold text-[#1E2A3A]">Rings</p>
          </Link>
        </li>

        {/* Watches */}
        <li>
          <Link href="/category/Watches" className="flex flex-col items-center rounded-xl bg-white/60 p-4 shadow-sm hover:shadow-md transition">
            <div className="h-40 w-40 overflow-hidden rounded-lg bg-[#FFE9EF]">
              <img src="/watches.png" alt="Watches" className="h-full w-full object-cover" />
            </div>
            <p className="mt-3 text-xl font-semibold text-[#1E2A3A]">Watches</p>
          </Link>
        </li>

        {/* Earrings */}
        <li>
          <Link href="/category/earring" className="flex flex-col items-center rounded-xl bg-white/60 p-4 shadow-sm hover:shadow-md transition">
            <div className="h-40 w-40 overflow-hidden rounded-lg bg-[#FFE9EF]">
              <img src="/earring.png" alt="Earrings" className="h-full w-full object-cover" />
            </div>
            <p className="mt-3 text-xl font-semibold text-[#1E2A3A]">Earrings</p>
          </Link>
        </li>

        {/* Bracelets */}
        <li>
          <Link href="/category/Bracelets" className="flex flex-col items-center rounded-xl bg-white/60 p-4 shadow-sm hover:shadow-md transition">
            <div className="h-40 w-40 overflow-hidden rounded-lg bg-[#FFE9EF]">
              <img src="/bracelet.png" alt="Bracelets" className="h-full w-full object-cover" />
            </div>
            <p className="mt-3 text-xl font-semibold text-[#1E2A3A]">Bracelets</p>
          </Link>
        </li>

        {/* Necklaces */}
        <li>
          <Link href="/category/Necklaces" className="flex flex-col items-center rounded-xl bg-white/60 p-4 shadow-sm hover:shadow-md transition">
            <div className="h-40 w-40 overflow-hidden rounded-lg bg-[#FFE9EF]">
              <img src="/necklaces.png" alt="Necklaces" className="h-full w-full object-cover" />
            </div>
            <p className="mt-3 text-xl font-semibold text-[#1E2A3A]">Necklaces</p>
          </Link>
        </li>

      </ul>
    </section>
  );
}

export default Categories;
