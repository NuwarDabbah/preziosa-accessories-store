import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#1E2A3A] text-[#FFE9EF] py-6">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        
        <p className="text-sm">
          {new Date().getFullYear()} Preziosa Jewelry -by Nuwar Dabbah
        </p>

        <ul className="flex gap-6 text-sm">
          <li>
            <Link href="/about" className="hover:text-[#D7BFA6] transition">About</Link>
          </li>
          <li>
            <Link href="/contact" className="hover:text-[#D7BFA6] transition">Contact</Link>
          </li>
          <li>
            <Link href="/privacy" className="hover:text-[#D7BFA6] transition">Privacy</Link>
          </li>
        </ul>

        <ul className="flex gap-4 text-sm">
          <li>
            <Link href="https://instagram.com" className="hover:text-[#D7BFA6] transition">IG</Link>
          </li>
          <li>
            <Link href="https://facebook.com" className="hover:text-[#D7BFA6] transition">FB</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
