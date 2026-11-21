import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Cpu,
  MapPin,
  Users,
  CheckCircle2,
  TrendingUp,
  Award,
  Building,
  ArrowRight
} from "lucide-react";

export default function About() {
  const pillars = [
    {
      icon: Cpu,
      title: "AI-Powered Triage",
      desc: "Instant NLP categorization, severity prediction, and department routing reduce grievance dispatch latency by 85%.",
      color: "from-blue-600 to-cyan-500",
    },
    {
      icon: MapPin,
      title: "Geospatial Clustering",
      desc: "Leaflet and OpenStreetMap integrations visualize density hot-spots, ward SLAs, and duplicate radar within 100 meters.",
      color: "from-cyan-500 to-teal-500",
    },
    {
      icon: ShieldCheck,
      title: "Photographic Evidence Audit",
      desc: "Before-and-after photo verification ensures no ticket is marked resolved without tangible proof and citizen sign-off.",
      color: "from-purple-600 to-indigo-500",
    },
    {
      icon: Users,
      title: "Civic Karma & Transparency",
      desc: "Citizens earn karma points, track real-time resolution timelines, and hold field engineers accountable in the public registry.",
      color: "from-emerald-600 to-green-500",
    },
  ];

  return (
    <div className="relative isolate min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Hero Banner */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-cyan-400">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
            Smart City Municipal Framework
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
            About <span className="cf-gradient-text">CivicFix AI</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base text-slate-300 leading-relaxed">
            CivicFix AI (Civic Works Management) is an enterprise-grade smart city platform engineered to bridge the gap between urban citizens, municipal administrators, and field engineers.
          </p>
        </div>

        {/* 4 Core Pillars */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="cf-glass rounded-3xl p-6 sm:p-8 border border-white/10 bg-[#10182A]/75 shadow-xl backdrop-blur-2xl transition hover:-translate-y-1 hover:border-cyan-400/40"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r ${p.color} text-white shadow-lg mb-4`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Impact Architecture */}
        <div className="mt-12 cf-glass rounded-3xl p-8 border border-white/10 bg-[#10182A]/75 shadow-xl backdrop-blur-2xl">
          <h2 className="text-xl font-bold text-white mb-4">Enterprise Smart City Architecture</h2>
          <div className="grid gap-6 md:grid-cols-3 text-xs text-slate-300">
            <div className="space-y-2 rounded-2xl border border-white/5 bg-white/5 p-4 backdrop-blur-md">
              <span className="text-base font-bold text-cyan-400">1. Citizen Reporting Tier</span>
              <p>
                Mobile-optimized web client enabling instant geo-stamped photo capture, NLP severity prediction, and live duplicate checking before submission.
              </p>
            </div>
            <div className="space-y-2 rounded-2xl border border-white/5 bg-white/5 p-4 backdrop-blur-md">
              <span className="text-base font-bold text-blue-400">2. Municipal Administration</span>
              <p>
                Centralized command console for automated department triage, ward SLA monitoring, and one-click engineer work order assignment.
              </p>
            </div>
            <div className="space-y-2 rounded-2xl border border-white/5 bg-white/5 p-4 backdrop-blur-md">
              <span className="text-base font-bold text-emerald-400">3. Field Operations</span>
              <p>
                Engineer mobile view featuring turn-by-turn navigation, mandatory completion photography uploads, and citizen verification loops.
              </p>
            </div>
          </div>
        </div>

        {/* Call to action */}
        <div className="mt-12 text-center">
          <Link
            to="/report"
            className="cf-button inline-flex items-center gap-2"
          >
            <span>Report a Civic Issue Now</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
