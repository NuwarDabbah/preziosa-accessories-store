"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

export default function ContactUs() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const onNameChange = (e: ChangeEvent<HTMLInputElement>) => setName(e.target.value);
  const onEmailChange = (e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value);
  const onMessageChange = (e: ChangeEvent<HTMLTextAreaElement>) => setMessage(e.target.value);

  const inputCls =
    "w-full rounded-xl border px-4 py-3 bg-white transition " +
    "border-pink-200 placeholder-[#1E2A3A] " +
    "focus:outline-none focus:border-[#1E2A3A] focus:ring-4 focus:ring-[#1E2A3A]/15";

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch("http://localhost:5000/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus(data.message || "Something went wrong.");
      } else {
        setStatus("Message sent successfully ✔");
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch (error) {
      console.error(error);
      setStatus("Failed to send. Try again later.");
    }

    setLoading(false);
  };

  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-gradient-to-b from-[#F7E6E6]">
      <div className="w-full max-w-lg">
        <div className="rounded-2xl bg-white p-8 shadow-xl ring-1">
          <header className="mb-6 text-center">
            <h1 className="text-3xl font-bold text-[#1E2A3A]">Contact Us</h1>
            <p className="mt-1 text-sm text-pink-600/80">We’d love to hear from you.</p>
          </header>

          <form onSubmit={onSubmit} className="space-y-2">
            <input
              name="name"
              placeholder="Name"
              value={name}
              onChange={onNameChange}
              className={inputCls}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={email}
              onChange={onEmailChange}
              className={inputCls}
              required
            />

            <textarea
              name="message"
              placeholder="Message"
              value={message}
              onChange={onMessageChange}
              rows={5}
              className={inputCls}
              required
            />

            <button
              type="submit"
              disabled={loading}
              className={`bg-[#1E2A3A] text-[#D7BFA6] px-51 py-2 border rounded-xl w-full mt-4 transition 
                ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-[#FFE9EF] hover:text-[#1E2A3A]"}`}
            >
              {loading ? "Sending..." : "Send"}
            </button>

            {/* Success or error message */}
            {status && (
              <p className="text-center text-sm mt-2 text-[#1E2A3A]">
                {status}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
