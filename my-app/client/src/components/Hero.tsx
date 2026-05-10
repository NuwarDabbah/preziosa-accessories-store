import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative w-full">
      {/* image */}
      <img
        src="/hero-model.jpg"
        alt="Jewelry Collection"
        width={1500}
        height={450}
        className="w-full object-cover"
      />

      {/* text over image */}
      <div className="absolute inset-0 flex flex-col items-start justify-center px-10">
        {/* text */}
        <h1 className="text-3xl md:text-5xl font-bold bg-[#1E2A3A] text-transparent bg-clip-text drop-shadow-lg">
          Fall-Winter 2025
        </h1>
        <p className="text-lg md:text-2xl bg-[#1E2A3A] text-transparent bg-clip-text mt-2 drop-shadow-md">
          precious jewelry as you dream
        </p>

        {/* buttons */}
        <div className="mt-4 flex gap-4">
          <Link
            href="/shop"
            className="bg-[#1E2A3A] text-[#D7BFA6] px-4 py-2 hover:bg-[#FFE9EF] hover:text-[#1E2A3A] transition border rounded-xl"
          >
            Shop now
          </Link>
        </div>
      </div>
    </section>
  );
}
