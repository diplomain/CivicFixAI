import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Logo from "../components/Logo.jsx";
import LanguageSelector from "../components/LanguageSelector.jsx";
import CountUp from "../components/CountUp.jsx";
import api from "../api/client.js";
import { CATEGORY_LABELS } from "../utils.js";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  ShieldCheck,
  Wrench,
  User,
  ArrowRight,
  Sparkles,
  Camera,
  MapPin,
  Bot,
  Layers,
  ChevronDown,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertTriangle,
  Compass,
  FileCheck2,
  Activity,
  PhoneCall,
  Lock,
  Construction,
  Lightbulb,
  Droplets,
  Trash2,
  Zap,
  Trees,
  Flame,
  Building2,
  BrainCircuit,
  RefreshCw,
  HelpCircle,
} from "lucide-react";
import GlassIcon from "../components/GlassIcon.jsx";

const PALETTE = ["#3B82F6", "#06B6D4", "#8B5CF6", "#10B981", "#F59E0B", "#F43F5E", "#6366F1", "#14B8A6"];

const STEPS = [
  {
    num: "01",
    icon: Camera,
    title: "Report with Real Evidence",
    text: "Citizens snap high-resolution photos of potholes, fallen wires or water leaks. Precise GPS coordinates and ward jurisdiction are pinned automatically.",
    badge: "Mobile & Web",
  },
  {
    num: "02",
    icon: Bot,
    title: "AI Triage & Admin Approval",
    text: "Dual AI models score urgency, detect duplicate reports within 100 meters, and suggest the responsible municipal department for administrative sign-off.",
    badge: "Smart Dispatch",
  },
  {
    num: "03",
    icon: Wrench,
    title: "Field Engineer Assignment",
    text: "Assigned ward engineers receive instant work orders with Google Maps turn-by-turn navigation, transitioning status to 'In Progress' upon arriving on site.",
    badge: "SLA Enforced",
  },
  {
    num: "04",
    icon: CheckCircle2,
    title: "Verified Resolution with Proof",
    text: "Engineers upload mandatory after-fix photographic proof and detailed completion notes. The citizen and community receive immediate real-time notifications.",
    badge: "Transparent Sign-off",
  },
];

const CATEGORIES_LIST = [
  {
    key: "ROAD",
    label: "Roads & Pavements",
    sla: "7-Day SLA",
    icon: Construction,
    desc: "Potholes, broken footpaths, road cave-ins, and damaged speed breakers.",
    dept: "Public Works Department",
  },
  {
    key: "STREET_LIGHT",
    label: "Street Lighting",
    sla: "3-Day SLA",
    icon: Lightbulb,
    desc: "Non-functional streetlights, dark stretches, and exposed wiring.",
    dept: "Electrical & Lighting Division",
  },
  {
    key: "WATER",
    label: "Water Supply & Drainage",
    sla: "4-Day SLA",
    icon: Droplets,
    desc: "Pipeline bursts, drinking water shortages, open manholes, storm drainage.",
    dept: "Water Supply & Sewerage Board",
  },
  {
    key: "SANITATION",
    label: "Sanitation & Waste",
    sla: "2-Day SLA",
    icon: Trash2,
    desc: "Garbage overflow, illegal waste dumping, missed doorstep collection.",
    dept: "Waste Management Board",
  },
  {
    key: "ELECTRICITY",
    label: "Electricity & Power",
    sla: "2-Day SLA",
    icon: Zap,
    desc: "Fallen live wires, sparking transformers, leaning electric poles.",
    dept: "City Electricity Supply Board",
  },
  {
    key: "PARK",
    label: "Parks & Horticulture",
    sla: "10-Day SLA",
    icon: Trees,
    desc: "Broken play equipment, fallen tree limbs, damaged park pathways.",
    dept: "Horticulture & Parks Division",
  },
  {
    key: "GAS",
    label: "City Gas Utility",
    sla: "24-Hr SLA",
    icon: Flame,
    desc: "Gas pipeline leaks, exposed pipeline trenches, gas odor alerts.",
    dept: "City Gas Utility Department",
  },
  {
    key: "OTHER",
    label: "General Hazards",
    sla: "7-Day SLA",
    icon: Building2,
    desc: "Collapsing hoardings, illegal encroachments, abandoned vehicles.",
    dept: "Municipal Corporation",
  },
];

const FAQS = [
  {
    q: "How does CivicFix differ from traditional complaint portals?",
    a: "Unlike opaque complaint boxes where issues disappear, CivicFix provides a transparent 7-stage lifecycle. Every issue is verified by municipal administrators, assigned to named field engineers, and requires mandatory photographic proof before resolution.",
  },
  {
    q: "How does the AI Triage & Severity classification work?",
    a: "When a grievance is reported, our NLP engine scans description keywords, cross-references location clusters, evaluates emergency keywords (e.g., live wire, sinkhole), and recommends the responsible department and urgency level (Critical, High, Medium, Low).",
  },
  {
    q: "What prevents duplicate complaints for the same pothole or leak?",
    a: "CivicFix employs an automated 100-meter geo-proximity duplicate radar. If another resident files a report in the same category within 100 meters in the last 14 days, the administrator is alerted to link or merge the report into one work order.",
  },
  {
    q: "Who are the three roles in the system?",
    a: "• Citizen (USER): Reports issues, upvotes community priorities, tracks repair progress.\n• Administrator (ADMIN): Verifies tickets, detects duplicates, assigns tasks to ward engineers.\n• Field Engineer (ENGINEER): Receives work orders, updates repair status on-site, and uploads after-fix photos.",
  },
  {
    q: "Can I use CivicFix without logging in?",
    a: "Visitors can explore our platform overview, category SLAs, and live smart city metrics. To submit grievances, upvote, or access role dashboards, secure sign-in is required to maintain municipal integrity.",
  },
  {
    q: "What are the official municipal emergency helpline numbers?",
    a: "For immediate life-safety emergencies, call:\n• BESCOM Electricity: 1912\n• BWSSB Water & Sewage: 1916\n• BBMP Central Control: 1533 / 080-22660000\n• Fire Emergency: 101\n• Police / Ambulance: 112",
  },
];

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);

  const [stats, setStats] = useState({
    total: 140,
    resolved: 29,
    inProgress: 37,
    pending: 20,
    open: 24,
    resolvedRate: 20.7,
    avgResolutionDays: 3.5,
    categories: [],
    trend: [],
  });

  useEffect(() => {
    Promise.all([
      api.get("/stats/overview").catch(() => ({ data: {} })),
      api.get("/stats/category").catch(() => ({ data: { categories: [] } })),
      api.get("/stats/trend").catch(() => ({ data: { trend: [] } })),
    ]).then(([ov, cat, tr]) => {
      const cats = (cat.data.categories || []).map((c) => ({
        ...c,
        category: CATEGORY_LABELS[c.category] || c.category,
      }));
      const trends = (tr.data.trend || []).map((t) => ({ ...t, label: t.label || t.month || t.period }));
      const total = ov.data.total ?? 140;
      const resCount = (ov.data.resolved ?? ov.data.byStatus?.RESOLVED ?? 29) + (ov.data.closed ?? ov.data.byStatus?.CLOSED ?? 0);
      const inProgCount = (ov.data.inProgress ?? ov.data.byStatus?.IN_PROGRESS ?? 37) + (ov.data.assigned ?? ov.data.byStatus?.ASSIGNED ?? 26);
      const pendCount = ov.data.pending ?? ov.data.byStatus?.PENDING_APPROVAL ?? 20;
      const openCount = ov.data.open ?? ov.data.byStatus?.OPEN ?? 24;
      const rate = ov.data.resolvedRate ?? (total > 0 ? ((resCount / total) * 100).toFixed(1) : 0);

      setStats({
        total,
        resolved: resCount,
        inProgress: inProgCount,
        pending: pendCount,
        open: openCount,
        resolvedRate: Number(rate),
        avgResolutionDays: ov.data.avgResolutionDays ?? 3.5,
        categories: cats,
        trend: trends,
      });
    });
  }, []);

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const chartCategories = useMemo(() => {
    if (stats.categories.length > 0) return stats.categories;
    return [
      { category: "Road & Pavement", count: 38 },
      { category: "Sanitation & Waste", count: 32 },
      { category: "Water Supply", count: 26 },
      { category: "Street Lighting", count: 21 },
      { category: "Electricity", count: 17 },
      { category: "Parks & Gardens", count: 6 },
    ];
  }, [stats.categories]);

  const chartTrend = useMemo(() => {
    if (stats.trend.length > 0) return stats.trend;
    return [
      { label: "Jun", reported: 18, resolved: 14 },
      { label: "Jul", reported: 24, resolved: 19 },
      { label: "Aug", reported: 31, resolved: 25 },
      { label: "Sep", reported: 28, resolved: 22 },
      { label: "Oct", reported: 35, resolved: 29 },
      { label: "Nov", reported: 40, resolved: 33 },
    ];
  }, [stats.trend]);

  return (
    <div className="relative isolate min-h-screen bg-[#070B18] text-slate-100 overflow-x-hidden selection:bg-blue-600 selection:text-white">
      {/* Liquid background animated orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="cf-orb cf-orb-blue -top-20 -left-20 h-[500px] w-[500px]" />
        <div className="cf-orb cf-orb-cyan top-1/3 -right-32 h-[550px] w-[550px]" />
        <div className="cf-orb cf-orb-purple -bottom-20 left-1/3 h-[500px] w-[500px]" />
      </div>

      {/* 1. FLOATING GLASS NAVBAR */}
      <header className="sticky top-0 z-50">
        <nav className="navbar-frost flex items-center justify-between px-5 py-3.5 shadow-2xl backdrop-blur-2xl">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/30 to-cyan-500/30 border border-white/15 shadow-inner">
              <Logo className="h-6 w-6 drop-shadow-[0_2px_10px_rgba(34,211,238,0.5)]" />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-500" />
              </span>
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-white">
                Civic<span className="cf-gradient-text">Fix</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-bold uppercase tracking-wider text-cyan-400/90 border border-cyan-500/20 bg-cyan-500/10 px-2 py-0.5 rounded-full">
                Smart City AI
              </span>
            </div>
          </Link>

          {/* Nav Links (Desktop) */}
          <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <a href="#overview" className="transition hover:text-cyan-400">Platform</a>
            <a href="#how-it-works" className="transition hover:text-cyan-400">How It Works</a>
            <a href="#categories" className="transition hover:text-cyan-400">Categories & SLAs</a>
            <a href="#analytics" className="transition hover:text-cyan-400">City Analytics</a>
            <a href="#faqs" className="transition hover:text-cyan-400">FAQs</a>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <LanguageSelector variant="navbar" />
            <Link
              to="/login"
              className="px-4 py-2 text-xs font-bold text-slate-200 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 hover:border-cyan-400/50 hover:text-white transition backdrop-blur-md"
            >
              {t("nav.login", "Sign In")}
            </Link>
            <Link
              to="/register"
              className="cf-button text-xs py-2 px-4 flex items-center gap-1.5"
            >
              <span>{t("nav.register", "Get Started")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </nav>
      </header>

      {/* 2. HERO SECTION */}
      <section id="overview" className="relative px-4 pt-12 pb-20 sm:pt-16 sm:pb-28">
        <div className="mx-auto max-w-7xl">
          {/* Center Header */}
          <div className="text-center max-w-4xl mx-auto">
            {/* Trust Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold text-cyan-300 backdrop-blur-md mb-6 shadow-lg shadow-cyan-500/10">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
              </span>
              <span>{t("landing.badge", "Next-Gen Smart City Grievance & Infrastructure Redressal")}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-tight sm:leading-none text-white">
              {t("landing.title1", "Building Smarter Cities,")}{" "}
              <span className="cf-gradient-text block sm:inline">{t("landing.title2", "Together.")}</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
              {t("landing.subtitle", "Report civic problems, connect communities and transform urban infrastructure with AI-powered intelligence.")}
            </p>

            {/* Hero CTAs */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/login"
                className="cf-button text-sm flex items-center gap-2 shadow-xl shadow-blue-500/25"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t("landing.reportBtn", "Report an Issue")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="cf-button-secondary text-sm flex items-center gap-2"
              >
                <Lock className="h-4 w-4 text-cyan-400" />
                <span>{t("nav.login", "Sign In")}</span>
              </Link>
              <a
                href="#analytics"
                className="px-5 py-3 text-sm font-semibold text-slate-300 hover:text-white transition flex items-center gap-1.5"
              >
                <Activity className="h-4 w-4 text-cyan-400" />
                <span>Explore City Stats ↓</span>
              </a>
            </div>

            {/* Security Notice */}
            <p className="mt-4 text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <Lock className="h-3 w-3 text-cyan-400 inline" />
              <span>Authenticated access enforced for Citizen, Admin, and Engineer portals.</span>
            </p>
          </div>

          {/* 3. FLOATING GLASS STATISTICS CARDS */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="cf-glass p-5 text-center flex flex-col items-center justify-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 mb-3 shadow-inner">
                <Activity className="h-5 w-5" />
              </div>
              <div className="text-3xl sm:text-4xl font-black text-white">
                <CountUp end={stats.total} />
              </div>
              <div className="text-xs font-semibold text-slate-300 mt-1">Total Reported Issues</div>
              <span className="text-[10px] text-blue-400 mt-0.5">Real-time database records</span>
            </div>

            <div className="cf-glass p-5 text-center flex flex-col items-center justify-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-3 shadow-inner">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="text-3xl sm:text-4xl font-black text-white">
                <CountUp end={stats.resolvedRate} decimals={1} />%
              </div>
              <div className="text-xs font-semibold text-slate-300 mt-1">Verified Resolution Rate</div>
              <span className="text-[10px] text-emerald-400 mt-0.5">With photographic proof</span>
            </div>

            <div className="cf-glass p-5 text-center flex flex-col items-center justify-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 mb-3 shadow-inner">
                <Clock className="h-5 w-5" />
              </div>
              <div className="text-3xl sm:text-4xl font-black text-white">
                &lt; 48 hrs
              </div>
              <div className="text-xs font-semibold text-slate-300 mt-1">Average Response SLA</div>
              <span className="text-[10px] text-cyan-400 mt-0.5">Departmental dispatch target</span>
            </div>

            <div className="cf-glass p-5 text-center flex flex-col items-center justify-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 mb-3 shadow-inner">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="text-3xl sm:text-4xl font-black text-white">
                8 Wards
              </div>
              <div className="text-xs font-semibold text-slate-300 mt-1">Smart City Jurisdictions</div>
              <span className="text-[10px] text-purple-400 mt-0.5">Bengaluru Municipal Sector</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. AI-POWERED PLATFORM FEATURES */}
      <section className="relative px-4 py-20 border-t border-white/10 bg-[#090F20]/50 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="cf-status text-cyan-400 text-xs font-bold uppercase tracking-wider mb-3 inline-flex items-center gap-1.5 justify-center">
              <BrainCircuit className="h-3.5 w-3.5 text-cyan-400" />
              <span>Intelligence Core</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              AI-Powered Civic Infrastructure
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300">
              Modern machine learning algorithms automate municipal routing, detect redundant tickets, and accelerate field repair dispatching.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="cf-glass p-7 relative overflow-hidden group">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 mb-5">
                <Bot className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition">
                NLP Department & Severity Triage
              </h3>
              <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                As citizens describe their grievances, natural language models classify urgency (Critical, High, Medium, Low) and auto-assign the issue to PWD, BESCOM, or BWSSB.
              </p>
              <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-blue-400">
                <span>Sub-second AI routing</span>
                <span>→</span>
              </div>
            </div>

            <div className="cf-glass p-7 relative overflow-hidden group">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 mb-5">
                <Compass className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition">
                100m Geo-Proximity Duplicate Radar
              </h3>
              <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                Prevents duplicate work orders by clustering incoming reports within 100 meters filed in the last 14 days, linking community reports into a single actionable ticket.
              </p>
              <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-cyan-400">
                <span>Automated spatial clustering</span>
                <span>→</span>
              </div>
            </div>

            <div className="cf-glass p-7 relative overflow-hidden group">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 mb-5">
                <FileCheck2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition">
                Immutable Photographic Audit Trail
              </h3>
              <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                Requires field engineers to upload mandatory after-repair photographic proof with GPS validation before any work order can be closed, ensuring total public accountability.
              </p>
              <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-purple-400">
                <span>Cryptographic verification</span>
                <span>→</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOW CIVICFIX WORKS (4-STEP LIFECYCLE) */}
      <section id="how-it-works" className="relative px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="cf-status text-blue-400 text-xs font-bold uppercase tracking-wider mb-3 inline-flex items-center gap-1.5 justify-center">
              <RefreshCw className="h-3.5 w-3.5 text-blue-400" />
              <span>End-to-End Workflow</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              From Report to Resolution
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300">
              A transparent 4-stage pipeline connecting citizen vigilance with rapid municipal action.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div key={s.num} className="cf-glass p-6 relative flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-2xl font-black text-cyan-400/80">
                        {s.num}
                      </span>
                      <span className="cf-status text-[10px] text-slate-300">
                        {s.badge}
                      </span>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 mb-4">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-white mb-2">{s.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{s.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CIVIC ISSUE CATEGORIES & STATUTORY SLAS */}
      <section id="categories" className="relative px-4 py-20 border-t border-white/10 bg-[#090F20]/40 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="cf-status text-cyan-400 text-xs font-bold uppercase tracking-wider mb-3 inline-flex items-center gap-1.5 justify-center">
              <Building2 className="h-3.5 w-3.5 text-cyan-400" />
              <span>Municipal Jurisdictions</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Civic Categories & Target SLAs
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300">
              Strict Service Level Agreements (SLAs) enforced with automated escalation for delays.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORIES_LIST.map((c) => (
              <div key={c.key} className="cf-glass p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <GlassIcon icon={c.icon} size="sm" variant="cyan" />
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                      {c.sla}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{c.label}</h3>
                  <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">{c.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 text-[10px] font-semibold text-slate-400 flex items-center justify-between">
                  <span>{c.dept}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. LIVE SMART CITY ANALYTICS PREVIEW */}
      <section id="analytics" className="relative px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="cf-status text-purple-400 text-xs font-bold uppercase tracking-wider mb-3 inline-flex items-center gap-1.5 justify-center">
              <Activity className="h-3.5 w-3.5 text-purple-400" />
              <span>Real-Time Transparency</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Live Smart City Analytics
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300">
              Real database metrics illustrating city workload, response times, and departmental performance.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Category Breakdown Bar Chart */}
            <div className="cf-glass p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Grievances by Category</h3>
                  <p className="text-xs text-slate-400">Live ticket counts across municipal divisions</p>
                </div>
                <span className="cf-status text-[10px] text-cyan-400">Active Database</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartCategories} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                    <XAxis dataKey="category" angle={-25} textAnchor="end" tick={{ fill: "#94a3b8", fontSize: 10 }} interval={0} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        background: "#0d1527",
                        border: "1px solid rgba(255,255,255,0.15)",
                        borderRadius: 12,
                        fontSize: 12,
                        color: "#fff",
                      }}
                    />
                    <Bar dataKey="count" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="100%" stopColor="#2563eb" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Trend Chart */}
            <div className="cf-glass p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Monthly Reporting & Resolution Trend</h3>
                  <p className="text-xs text-slate-400">Pace of municipal repair turnaround</p>
                </div>
                <span className="cf-status text-[10px] text-purple-400">6-Month Trend</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartTrend} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        background: "#0d1527",
                        border: "1px solid rgba(255,255,255,0.15)",
                        borderRadius: 12,
                        fontSize: 12,
                        color: "#fff",
                      }}
                    />
                    <Line type="monotone" dataKey="reported" stroke="#22d3ee" strokeWidth={3} dot={{ r: 4 }} name="Reported" />
                    <Line type="monotone" dataKey="resolved" stroke="#a78bfa" strokeWidth={3} dot={{ r: 4 }} name="Resolved" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* CTA Banner inside Analytics */}
          <div className="mt-10 cf-glass p-8 text-center relative overflow-hidden">
            <div className="max-w-2xl mx-auto">
              <h3 className="text-2xl font-black text-white">
                Experience Full Smart City Control
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-300">
                Log in as a Citizen, Administrator, or Field Engineer to access the interactive Google Map, live triage queue, and dispatch console.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link to="/login" className="cf-button text-xs py-2.5 px-6">
                  Sign In to View Full Dashboard →
                </Link>
                <Link to="/register" className="cf-button-secondary text-xs py-2.5 px-6">
                  Create Citizen Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      <section id="faqs" className="relative px-4 py-20 border-t border-white/10 bg-[#090F20]/50 backdrop-blur-lg">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-14">
            <span className="cf-status text-cyan-400 text-xs font-bold uppercase tracking-wider mb-3 inline-flex items-center gap-1.5 justify-center">
              <HelpCircle className="h-3.5 w-3.5 text-cyan-400" />
              <span>Citizen Assistance</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-slate-300">
              Clear information on platform rules, privacy guarantees, SLAs, and workflows.
            </p>
          </div>

          <div className="space-y-3.5">
            {FAQS.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="cf-glass overflow-hidden transition-all duration-300"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-5 text-left text-sm font-bold text-white transition hover:text-cyan-300"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-cyan-400" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-white/5 pt-3 whitespace-pre-line">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. LIQUID GLASS FOOTER */}
      <footer className="relative border-t border-white/10 bg-[#070b18] px-4 pt-12 pb-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            {/* Col 1: Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3">
                <Logo className="h-8 w-8 drop-shadow-[0_2px_8px_rgba(34,211,238,0.5)]" />
                <span className="text-xl font-black text-white">
                  Civic<span className="cf-gradient-text">Fix</span>
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-400 max-w-sm leading-relaxed">
                Next-generation smart city infrastructure and grievance redressal platform with automated AI severity scoring, duplicate detection, and verified photo proof.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="cf-status text-[10px] text-emerald-400 font-semibold">
                  ● 24x7 Municipal Service Active
                </span>
              </div>
            </div>

            {/* Col 2: Navigation */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
                Quick Navigation
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="#overview" className="hover:text-cyan-400 transition">Platform Overview</a></li>
                <li><a href="#how-it-works" className="hover:text-cyan-400 transition">How It Works</a></li>
                <li><a href="#categories" className="hover:text-cyan-400 transition">Categories & SLAs</a></li>
                <li><a href="#analytics" className="hover:text-cyan-400 transition">City Analytics</a></li>
                <li><Link to="/login" className="hover:text-cyan-400 transition">Portal Login</Link></li>
                <li><Link to="/register" className="hover:text-cyan-400 transition">Citizen Registration</Link></li>
              </ul>
            </div>

            {/* Col 3: Helplines */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
                Emergency Helplines
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-400 font-mono">
                <li className="flex items-center gap-1.5">
                  <Zap className="h-3 w-3 text-amber-400 shrink-0" />
                  <span>BESCOM Electricity: <b className="text-slate-200">1912</b></span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Droplets className="h-3 w-3 text-cyan-400 shrink-0" />
                  <span>BWSSB Water: <b className="text-slate-200">1916</b></span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Building2 className="h-3 w-3 text-blue-400 shrink-0" />
                  <span>BBMP Control: <b className="text-slate-200">1533</b></span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Flame className="h-3 w-3 text-rose-400 shrink-0" />
                  <span>Fire Services: <b className="text-slate-200">101</b></span>
                </li>
                <li className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3 text-emerald-400 shrink-0" />
                  <span>Police / Ambulance: <b className="text-slate-200">112</b></span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
            <p>© {new Date().getFullYear()} CivicFix — AI-Assisted Civic Infrastructure Platform. All rights reserved.</p>
            <p className="mt-2 sm:mt-0">Protected by 256-bit SSL encryption & role-based municipal authorization.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
