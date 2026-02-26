"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, CheckCircle2, Clock } from "lucide-react";
import { assertApiSuccess, parseApiResponse } from "@/lib/api-client";

export default function ContactPage() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setSubmitError("");

    const formData = new FormData(e.currentTarget);
    const body = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      message: formData.get("message"),
      purpose: "OTHER",
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const payload = await parseApiResponse<{ message?: string }>(response);

      assertApiSuccess(payload, "Failed to send message");

      setSent(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to send message right now.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      {/* Hero */}
      <section style={{ backgroundColor: "#0A2342" }} className="py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center lg:px-8">
          <span
            className="mb-4 inline-block rounded-full px-4 py-1 text-xs font-semibold tracking-widest uppercase"
            style={{ backgroundColor: "rgba(201,168,76,0.15)", color: "#C9A84C" }}
          >
            Get In Touch
          </span>
          <h1 className="font-heading text-4xl font-bold lg:text-5xl">Talk to a Property Specialist</h1>
          <p className="mt-4 text-lg" style={{ color: "rgba(255,255,255,0.7)" }}>
            Need help buying, renting, or listing a property? Our team is ready to guide you.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Contact info cards */}
          <div className="space-y-5">
            {[
              {
                icon: <Mail className="h-5 w-5" style={{ color: "#C9A84C" }} />,
                label: "Email Us",
                value: "info@taha.pk",
                note: "General inquiries & listing assistance",
              },
              {
                icon: <Phone className="h-5 w-5" style={{ color: "#C9A84C" }} />,
                label: "Call Us",
                value: "+92 300 1234567",
                note: "Mon–Sat, 10:00 AM to 7:00 PM",
              },
              {
                icon: <MapPin className="h-5 w-5" style={{ color: "#C9A84C" }} />,
                label: "Our Office",
                value: "Lahore, Punjab, Pakistan",
                note: "Consultations by appointment",
              },
              {
                icon: <Clock className="h-5 w-5" style={{ color: "#C9A84C" }} />,
                label: "Response Time",
                value: "Within 2 Business Hours",
                note: "We aim to respond promptly",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-4 rounded-xl border p-5 shadow-sm"
                style={{ backgroundColor: "#F4F1EC" }}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: "rgba(10,35,66,0.08)" }}
                >
                  {item.icon}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#0A2342" }}>
                    {item.label}
                  </p>
                  <p className="mt-0.5 font-medium text-gray-800">{item.value}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{item.note}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Contact form */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border bg-white p-8 shadow-sm">
              <h2 className="font-heading text-2xl font-bold" style={{ color: "#0A2342" }}>
                Submit Your Inquiry
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Share your requirement and we&apos;ll respond with the right next steps.
              </p>

              {sent ? (
                <div className="mt-8 flex flex-col items-center py-10 text-center">
                  <CheckCircle2 className="mb-4 h-14 w-14" style={{ color: "#C9A84C" }} />
                  <h3 className="text-xl font-bold" style={{ color: "#0A2342" }}>Message Sent!</h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Thank you for contacting Taha.pk. A specialist will reach out to you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5" aria-busy={sending}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        Full Name
                      </label>
                      <input
                        id="name"
                        name="name"
                        placeholder="Your full name"
                        autoComplete="name"
                        disabled={sending}
                        required
                        className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#0A2342] focus:ring-2 focus:ring-[#0A2342]/10 disabled:opacity-50"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Email Address
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="your@email.com"
                        autoComplete="email"
                        disabled={sending}
                        required
                        className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#0A2342] focus:ring-2 focus:ring-[#0A2342]/10 disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                      Phone <span className="text-gray-400">(optional)</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      placeholder="+92 3xx xxxxxxx"
                      autoComplete="tel"
                      disabled={sending}
                      className="h-11 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#0A2342] focus:ring-2 focus:ring-[#0A2342]/10 disabled:opacity-50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700">
                      Your Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      placeholder="Tell us how we can help — property type, budget, location preference..."
                      disabled={sending}
                      required
                      className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#0A2342] focus:ring-2 focus:ring-[#0A2342]/10 disabled:opacity-50"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sending}
                    className="h-11 w-full rounded-lg font-semibold text-sm text-white transition hover:opacity-90 disabled:opacity-60"
                    style={{ backgroundColor: "#0A2342" }}
                  >
                    {sending ? "Sending..." : "Send Message"}
                  </button>

                  {submitError ? (
                    <p role="alert" aria-live="assertive" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {submitError}
                    </p>
                  ) : null}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
