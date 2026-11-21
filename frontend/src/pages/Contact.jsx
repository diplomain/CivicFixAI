import { useState } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  AlertTriangle,
  Building,
  CheckCircle2
} from "lucide-react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setForm({ name: "", email: "", subject: "", message: "" });
    }, 4000);
  };

  const emergencyContacts = [
    { name: "BBMP Control Room (Central)", phone: "080-22660000", timing: "24/7 Helpline" },
    { name: "BWSSB Water & Drainage Help", phone: "1916", timing: "24/7 Water Emergency" },
    { name: "BESCOM Power Emergency", phone: "1912", timing: "Live Wire / Transformer Hazards" },
    { name: "City Traffic Police Control", phone: "103 / 080-22943030", timing: "Traffic Obstruction" },
  ];

  return (
    <div className="relative isolate min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-cyan-400">
            Municipal Public Grievance Desk
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            Contact & <span className="cf-gradient-text">Civic Support</span>
          </h1>
          <p className="mx-auto max-w-xl text-xs sm:text-sm text-slate-300">
            Need immediate civic assistance or have questions regarding your ward's ongoing public works? Reach out directly to municipal coordinators.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Emergency Hotlines Strip (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="cf-glass rounded-3xl p-6 border border-white/10 bg-[#10182A]/75 shadow-xl backdrop-blur-2xl">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-400" />
                24x7 Emergency Helplines
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                For life-threatening hazards or sudden infrastructure collapses:
              </p>

              <div className="mt-4 space-y-3">
                {emergencyContacts.map((c) => (
                  <div
                    key={c.name}
                    className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md transition hover:border-cyan-400/40"
                  >
                    <p className="text-xs font-bold text-white">{c.name}</p>
                    <div className="mt-1 flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-cyan-300">{c.phone}</span>
                      <span className="text-[10px] text-slate-400">{c.timing}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Headquarters Card */}
            <div className="cf-glass rounded-3xl p-6 border border-white/10 bg-[#10182A]/75 shadow-xl backdrop-blur-2xl space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building className="h-4 w-4 text-cyan-400" />
                Municipal CivicFix Command
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Central City Corporation Office, N.R. Square, Hudson Circle, Bengaluru, Karnataka 560002
              </p>
              <div className="pt-2 text-xs text-slate-300 space-y-1">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-cyan-400" />
                  <span>support@civicfix.in</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Administrative Office: 9:00 AM – 6:00 PM (Mon–Sat)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Message Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="cf-glass rounded-3xl p-6 sm:p-8 border border-white/10 bg-[#10182A]/75 shadow-xl backdrop-blur-2xl">
              <h2 className="text-lg font-bold text-white">Send an Official Inquiry</h2>
              <p className="mt-1 text-xs text-slate-300">
                Submit an inquiry regarding municipal operations, SLA tracking, or technical portal feedback.
              </p>

              {sent && (
                <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-950/40 p-4 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span>Your message has been dispatched to the municipal grievance cell. Reference ID: CFX-{Date.now().toString().slice(-6)}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="name">
                      Full Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 outline-none backdrop-blur-md focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="email">
                      Official / Personal Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 outline-none backdrop-blur-md focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="subject">
                    Subject / Concern Category
                  </label>
                  <input
                    id="subject"
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="e.g. Inquiring regarding Road SLA escalation in Ward 10"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 outline-none backdrop-blur-md focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="message">
                    Detailed Message
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Describe your inquiry, report reference number, or suggestion…"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 outline-none backdrop-blur-md focus:border-cyan-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full cf-button flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>Send Municipal Inquiry</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
