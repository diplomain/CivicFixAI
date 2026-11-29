import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import Logo from "../components/Logo.jsx";
import LanguageSelector from "../components/LanguageSelector.jsx";
import CountUp from "../components/CountUp.jsx";
import api from "../api/client.js";
import HowItWorksVideo from "../components/HowItWorksVideo.jsx";
import { CATEGORY_LABELS } from "../utils.js";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  ArrowRight,
  Sparkles,
  Camera,
  MapPin,
  Bot,
  ChevronDown,
  CheckCircle2,
  Clock,
  Activity,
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
  ShieldCheck,
  Wrench,
  Trophy,
  Volume2,
  VolumeX,
  Menu,
  X,
  AlertCircle,
  Waves,
  Compass,
  Award,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const BengaluruCityScene = lazy(() => import("../components/three/BengaluruCityScene.jsx"));

const WORKFLOW_STAGES = [
  {
    num: "01",
    icon: Camera,
    title: "Citizen Reports an Issue",
    text: "Residents capture photos, GPS coordinates, and ward context for potholes, waste, water leaks, or streetlight outages.",
    tag: "Citizen Input",
  },
  {
    num: "02",
    icon: Bot,
    title: "AI Analyzes the Complaint",
    text: "Our multilingual NLP triage assistant suggests category, severity, and responsible municipal department while flagging nearby duplicates.",
    tag: "Transparent Triage",
  },
  {
    num: "03",
    icon: ShieldCheck,
    title: "Department Verifies Complaint",
    text: "Authorized municipal administrators verify validity, review duplicates, and dispatch the work order to a ward engineer.",
    tag: "Admin Sign-off",
  },
  {
    num: "04",
    icon: Wrench,
    title: "Engineer Performs Repair",
    text: "Assigned field engineers navigate to the coordinates, update live status to In Progress, and upload mandatory after-fix photo proof.",
    tag: "Field Action",
  },
  {
    num: "05",
    icon: CheckCircle2,
    title: "Citizen Verifies Resolution",
    text: "Reporters review completion proof and close the ticket with feedback, updating public resolution metrics and civic points.",
    tag: "Verified Closure",
  },
];

const CATEGORIES_LIST = [
  { key: "ROAD", label: "Roads & Potholes", sla: "7-Day SLA", icon: Construction, desc: "Potholes, asphalt cracks, footpath damage, and road cave-ins.", dept: "Public Works Department" },
  { key: "SANITATION", label: "Garbage & Sanitation", sla: "2-Day SLA", icon: Trash2, desc: "Garbage overflow, missed collection, and illegal waste dumping.", dept: "Solid Waste Management" },
  { key: "WATER", label: "Water Supply", sla: "4-Day SLA", icon: Droplets, desc: "Pipeline bursts, supply contamination, and leaking main valves.", dept: "BWSSB Water Board" },
  { key: "STREET_LIGHT", label: "Streetlights", sla: "3-Day SLA", icon: Lightbulb, desc: "Dark street stretches, flickering LED fixtures, and pole faults.", dept: "Electrical & Lighting" },
  { key: "DRAINAGE", label: "Drainage & Sewage", sla: "3-Day SLA", icon: Waves, desc: "Blocked stormwater drains, open manholes, and sewage overflow.", dept: "Stormwater Division" },
  { key: "ELECTRICITY", label: "Infrastructure & Power", sla: "2-Day SLA", icon: Zap, desc: "Sparking transformers, sagging overhead cables, and leaning poles.", dept: "BESCOM Power Grid" },
  { key: "PARK", label: "Environmental & Parks", sla: "10-Day SLA", icon: Trees, desc: "Fallen branches, damaged park walkways, and civic green upkeep.", dept: "Horticulture Division" },
  { key: "OTHER", label: "Other Civic Issues", sla: "7-Day SLA", icon: Building2, desc: "Damaged public property, traffic signage, and general hazards.", dept: "City Administration" },
];

const FAQS = [
  {
    q: "How does CivicFix AI verify and resolve complaints?",
    a: "Every submission enters a transparent workflow: Citizen report → AI triage suggestion → Admin verification & engineer dispatch → Field repair with photographic proof → Citizen resolution verification.",
  },
  {
    q: "How does the AI triage and duplicate detection work?",
    a: "CivicFix AI runs a deterministic multilingual NLP keyword classifier (across 14 languages) to suggest category, priority, and department, paired with a 100-meter / 14-day proximity duplicate check. An authorized administrator always makes the final approval decision.",
  },
  {
    q: "Are live dashboard numbers and map pins real?",
    a: "Yes. Every statistic, chart, department performance metric, and map marker on CivicFix AI is queried directly from our PostgreSQL database. Issues without GPS coordinates are never assigned invented locations.",
  },
  {
    q: "What are the three authenticated roles?",
    a: "• Citizen (USER): Submits issues with photos/GPS, upvotes community priorities, tracks timelines, and verifies fixes.\n• Administrator (ADMIN): Reviews pending reports, manages departments/users/ads, and assigns engineers.\n• Field Engineer (ENGINEER): Executes assigned work orders and uploads resolution proof.",
  },
  {
    q: "How is citizen privacy protected?",
    a: "Public endpoints never expose citizen email addresses, phone numbers, or password hashes. Role-based permissions are enforced on every Express API route via signed JWT verification.",
  },
];

function useAmbientAudio() {
  const ctxRef = useRef(null);
  const gainRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    try {
      if (!ctxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = "sine";
        osc2.type = "triangle";
        osc1.frequency.value = 110;
        osc2.frequency.value = 164.81;
        gain.gain.value = 0.02;
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start();
        osc2.start();
        ctxRef.current = ctx;
        gainRef.current = gain;
        setPlaying(true);
        return;
      }

      if (playing) {
        ctxRef.current.suspend();
        setPlaying(false);
      } else {
        ctxRef.current.resume();
        setPlaying(true);
      }
    } catch {
      setPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return { playing, toggle };
}

export default function Home() {
  const { t } = useTranslation();
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 768 : false));
  const [openFaq, setOpenFaq] = useState(null);
  const [legalModal, setLegalModal] = useState(null); // "privacy" | "terms" | null
  const { playing: audioOn, toggle: toggleAudio } = useAmbientAudio();

  // Real database state (zero fabricated fallback numbers)
  const [liveState, setLiveState] = useState({
    loading: true,
    error: false,
    overview: null,
    categories: [],
    trend: [],
    departments: [],
    wards: [],
    leaderboard: [],
    recentIssues: [],
  });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / docH)));
    };
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Fetch genuine live metrics from Express + Neon PostgreSQL
  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/stats/overview"),
      api.get("/stats/category"),
      api.get("/stats/trend"),
      api.get("/stats/departments"),
      api.get("/stats/ward"),
      api.get("/stats/leaderboard"),
      api.get("/issues?limit=6"),
    ])
      .then(([ov, cat, tr, dept, wd, lead, iss]) => {
        if (!active) return;
        setLiveState({
          loading: false,
          error: false,
          overview: ov.data || null,
          categories: (cat.data?.categories || []).map((c) => ({
            ...c,
            label: CATEGORY_LABELS[c.category] || c.category,
          })),
          trend: (tr.data?.trend || []).map((x) => ({ ...x, label: x.label || x.period })),
          departments: dept.data?.departments || [],
          wards: wd.data?.wards || [],
          leaderboard: (lead.data?.leaderboard || []).slice(0, 5),
          recentIssues: iss.data?.issues || [],
        });
      })
      .catch(() => {
        if (!active) return;
        setLiveState((prev) => ({ ...prev, loading: false, error: true }));
      });
    return () => {
      active = false;
    };
  }, []);

  // GSAP Hero Entrance + ScrollTrigger section choreography
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.utils.toArray(".gsap-reveal-section").forEach((section) => {
        gsap.from(section, {
          y: 32,
          opacity: 0,
          duration: 0.75,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const ov = liveState.overview;
  const activeAssignments = ov ? (ov.assigned || 0) + (ov.inProgress || 0) : 0;

  const sceneStats = useMemo(
    () => ({
      loading: liveState.loading,
      error: liveState.error,
      total: ov?.total ?? 0,
      resolvedRate: ov?.resolvedRate ?? 0,
    }),
    [liveState.loading, liveState.error, ov]
  );

  return (
    <div
      ref={rootRef}
      className="relative isolate min-h-screen bg-[#050817] text-[#F5F8FF] overflow-x-hidden selection:bg-[#247BFF] selection:text-white"
    >
      {/* Ambient Smart City Radial Lighting */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="cf-orb cf-orb-blue -top-24 -left-24 h-[520px] w-[520px] opacity-25" />
        <div className="cf-orb cf-orb-cyan top-1/3 -right-32 h-[540px] w-[540px] opacity-20" />
        <div className="cf-orb cf-orb-purple -bottom-24 left-1/3 h-[500px] w-[500px] opacity-20" />
      </div>

      {/* A. FLOATING GLASS NAVIGATION */}
      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
        <nav
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-4 py-3 backdrop-blur-2xl transition-all duration-300 ${
            scrolled
              ? "border-white/20 bg-[#0A1226]/90 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
              : "border-white/12 bg-[#0A1226]/65 shadow-xl"
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-[#247BFF]/30 to-[#00D9FF]/25">
              <Logo className="h-6 w-6 drop-shadow-[0_2px_10px_rgba(0,217,255,0.55)]" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-[#F5F8FF]">
                CivicFix <span className="cf-gradient-text">AI</span>
              </span>
              <span className="hidden lg:inline-block ml-2 rounded-full border border-[#00D9FF]/30 bg-[#00D9FF]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#00D9FF]">
                Smart City 4D
              </span>
            </div>
          </Link>

          <div className="hidden xl:flex items-center gap-5 text-xs font-semibold text-[#AAB8D0]">
            <a href="#home" className="hover:text-[#00D9FF] transition">Home</a>
            <a href="#platform" className="hover:text-[#00D9FF] transition">Platform</a>
            <a href="#how-it-works" className="hover:text-[#00D9FF] transition">How It Works</a>
            <a href="#smart-city" className="hover:text-[#00D9FF] transition">Smart City</a>
            <a href="#analytics" className="hover:text-[#00D9FF] transition">Analytics</a>
            <a href="#community" className="hover:text-[#00D9FF] transition">Community</a>
            <a href="#faqs" className="hover:text-[#00D9FF] transition">About</a>
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleAudio}
              aria-label={audioOn ? "Mute ambient smart city tone" : "Play subtle ambient smart city tone"}
              title={audioOn ? "Mute ambient sound" : "Optional ambient sound"}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#AAB8D0] hover:border-[#00D9FF]/50 hover:text-white transition cursor-pointer"
            >
              {audioOn ? <Volume2 className="h-4 w-4 text-[#00D9FF]" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <LanguageSelector variant="navbar" />
            <Link
              to="/login"
              className="rounded-xl border border-white/16 bg-white/7 px-3.5 py-2 text-xs font-bold text-[#F5F8FF] hover:border-[#00D9FF]/50 hover:bg-white/12 transition"
            >
              {t("nav.login", "Sign In")}
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#247BFF] to-[#00D9FF] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:brightness-110 transition"
            >
              <span>{t("nav.register", "Get Started")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenu((m) => !m)}
            aria-label="Toggle navigation menu"
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {mobileMenu && (
          <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/15 bg-[#0A1226]/95 p-4 backdrop-blur-2xl md:hidden">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#AAB8D0]">
              <a href="#home" onClick={() => setMobileMenu(false)} className="rounded-xl p-2 hover:bg-white/5">Home</a>
              <a href="#platform" onClick={() => setMobileMenu(false)} className="rounded-xl p-2 hover:bg-white/5">Platform</a>
              <a href="#how-it-works" onClick={() => setMobileMenu(false)} className="rounded-xl p-2 hover:bg-white/5">How It Works</a>
              <a href="#smart-city" onClick={() => setMobileMenu(false)} className="rounded-xl p-2 hover:bg-white/5">Smart City</a>
              <a href="#analytics" onClick={() => setMobileMenu(false)} className="rounded-xl p-2 hover:bg-white/5">Analytics</a>
              <a href="#community" onClick={() => setMobileMenu(false)} className="rounded-xl p-2 hover:bg-white/5">Community</a>
            </div>
            <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
              <Link to="/login" className="flex-1 rounded-xl border border-white/15 py-2 text-center text-xs font-bold text-white">
                Sign In
              </Link>
              <Link to="/register" className="flex-1 rounded-xl bg-gradient-to-r from-[#247BFF] to-[#00D9FF] py-2 text-center text-xs font-bold text-white">
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* B. IMMERSIVE 3D BENGALURU HERO SECTION */}
      <section id="home" ref={heroRef} className="relative px-4 pt-10 pb-16 sm:px-6 lg:pt-14 lg:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#00D9FF]/30 bg-[#00D9FF]/10 px-4 py-1.5 text-xs font-bold text-[#00D9FF] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#00D69A] animate-pulse" />
              <span>CIVICFIX AI · BENGALURU SMART CITY PLATFORM</span>
            </div>

            <h1 className="hero-stagger text-4xl font-black tracking-tight leading-[1.06] text-[#F5F8FF] sm:text-5xl lg:text-6xl">
              BUILDING SMARTER CITIES,{" "}
              <span className="cf-gradient-text block">TOGETHER.</span>
            </h1>

            <p className="hero-stagger max-w-xl text-sm sm:text-base text-[#AAB8D0] leading-relaxed">
              Transforming urban infrastructure through citizen participation, intelligent grievance management, and AI-powered city insights backed by live municipal records.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
              <motion.div whileHover={{ y: -2, scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#247BFF] to-[#00D9FF] px-6 py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_12px_32px_rgba(36,123,255,0.35)] hover:brightness-110 transition"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>REPORT AN ISSUE</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <a
                  href="#smart-city"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/16 bg-white/7 px-5 py-3.5 text-xs sm:text-sm font-bold text-[#F5F8FF] backdrop-blur-xl hover:border-[#00D9FF]/50 hover:bg-white/12 transition"
                >
                  <Compass className="h-4 w-4 text-[#00D9FF]" />
                  <span>EXPLORE SMART CITY</span>
                </a>
              </motion.div>

              <Link
                to="/login?role=ADMIN"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-[#9874FF]/35 bg-[#9874FF]/10 px-4 py-3.5 text-xs font-bold text-[#F5F8FF] hover:bg-[#9874FF]/20 transition"
              >
                <Lock className="h-3.5 w-3.5 text-[#9874FF]" />
                <span>OFFICIAL LOGIN</span>
              </Link>
            </div>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2 text-[11px] text-[#AAB8D0]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#00D69A]" /> Role-Secured Portal
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#00D9FF]" /> Real Geo-Coordinates
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BrainCircuit className="h-3.5 w-3.5 text-[#9874FF]" /> Multilingual AI Triage
              </span>
            </div>
          </div>

          {/* Right 3D Bengaluru Environment */}
          <div className="hero-stagger lg:col-span-6">
            <Suspense
              fallback={
                <div className="flex h-[420px] sm:h-[490px] lg:h-[540px] w-full items-center justify-center rounded-3xl border border-white/15 bg-[#0A1226]/90 backdrop-blur-2xl">
                  <div className="flex flex-col items-center gap-3 text-xs text-[#AAB8D0]">
                    <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#00D9FF] border-t-transparent" />
                    <span>Initializing 3D Bengaluru City Twin...</span>
                  </div>
                </div>
              }
            >
              <BengaluruCityScene stats={sceneStats} scrollProgress={scrollProgress} isMobile={isMobile} />
            </Suspense>
          </div>
        </div>
      </section>

      {/* C. LIVE CITY STATISTICS (REAL DATABASE METRICS ONLY) */}
      <section id="platform" className="gsap-reveal-section border-t border-white/10 bg-[#0A1226]/55 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#00D9FF]">
                Live PostgreSQL Telemetry
              </span>
              <h2 className="mt-1 text-2xl font-black text-[#F5F8FF] sm:text-4xl">
                Real-Time Municipal Pulse
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-[#AAB8D0]">
              <span className={`h-2 w-2 rounded-full ${liveState.error ? "bg-[#FF5572]" : "bg-[#00D69A] animate-pulse"}`} />
              {liveState.loading ? "Querying database..." : liveState.error ? "Backend unavailable" : "Verified live database counts"}
            </span>
          </div>

          {liveState.loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
              {Array.from({ length: 7 }).map((_, idx) => (
                <div key={idx} className="skeleton h-28 rounded-2xl bg-white/5" />
              ))}
            </div>
          ) : liveState.error || !ov ? (
            <div className="flex items-center gap-3 rounded-2xl border border-[#FFB648]/30 bg-[#FFB648]/10 p-5 text-xs text-[#F5F8FF]">
              <AlertCircle className="h-5 w-5 shrink-0 text-[#FFB648]" />
              <span>Live city statistics are currently unavailable because the API did not respond. No fabricated figures are shown.</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
              {[
                { label: "Total Complaints", val: ov.total ?? 0, color: "text-[#F5F8FF]" },
                { label: "Resolved", val: (ov.resolved ?? 0) + (ov.closed ?? 0), color: "text-[#00D69A]" },
                { label: "Pending Review", val: ov.pending ?? 0, color: "text-[#FFB648]" },
                { label: "Active Assigned", val: activeAssignments, color: "text-[#247BFF]" },
                { label: "Resolution Rate", val: ov.resolvedRate ?? 0, suffix: "%", decimals: 1, color: "text-[#00D9FF]" },
                { label: "Avg Fix Time", val: ov.avgResolutionDays ?? 0, suffix: "d", decimals: 1, color: "text-[#9874FF]" },
                { label: "Active Wards", val: liveState.wards.length, color: "text-[#00D9FF]" },
              ].map((m) => (
                <motion.div
                  key={m.label}
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur-xl shadow-lg"
                >
                  <p className="text-[11px] font-semibold text-[#AAB8D0]">{m.label}</p>
                  <p className={`mt-2 text-2xl sm:text-3xl font-black ${m.color}`}>
                    <CountUp end={Number(m.val) || 0} decimals={m.decimals || 0} />
                    {m.suffix || ""}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* D. HOW CIVICFIX WORKS — 5 STAGES WITH ANIMATED CONNECTORS */}
      <section id="how-it-works" className="gsap-reveal-section px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#00D9FF]">
              <RefreshCw className="h-3.5 w-3.5" /> 5-Stage Lifecycle
            </span>
            <h2 className="mt-2 text-3xl font-black text-[#F5F8FF] sm:text-4xl">
              How CivicFix AI Works
            </h2>
            <p className="mt-3 text-sm text-[#AAB8D0]">
              Every grievance moves through five auditable stages from citizen report to verified closure.
            </p>
          </div>

          <HowItWorksVideo />

          <div className="relative grid gap-5 md:grid-cols-5">
            {/* Animated connecting line on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-11 left-10 right-10 hidden h-[2px] bg-gradient-to-r from-[#247BFF]/40 via-[#00D9FF] to-[#00D69A]/50 md:block"
            />
            {WORKFLOW_STAGES.map((stage) => {
              const Icon = stage.icon;
              return (
                <motion.div
                  key={stage.num}
                  whileHover={{ y: -5 }}
                  className="relative rounded-2xl border border-white/15 bg-[#0A1226]/85 p-5 backdrop-blur-xl shadow-xl"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-[#00D9FF]/40 bg-gradient-to-br from-[#247BFF]/30 to-[#00D9FF]/20 text-[#00D9FF]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-lg font-black text-[#00D9FF]/75">{stage.num}</span>
                  </div>
                  <span className="inline-block rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-[#AAB8D0]">
                    {stage.tag}
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-[#F5F8FF]">{stage.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#AAB8D0]">{stage.text}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. CIVIC ISSUE CATEGORIES */}
      <section id="categories" className="gsap-reveal-section border-t border-white/10 bg-[#0A1226]/45 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#247BFF]">Municipal Coverage</span>
            <h2 className="mt-2 text-3xl font-black text-[#F5F8FF] sm:text-4xl">Civic Issue Categories & SLAs</h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES_LIST.map((c) => {
              const Icon = c.icon;
              return (
                <motion.div
                  key={c.key}
                  whileHover={{ y: -4 }}
                  className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-xl transition hover:border-[#00D9FF]/45"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#247BFF]/35 bg-[#247BFF]/15 text-[#00D9FF]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-[#00D9FF]/30 bg-[#00D9FF]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#00D9FF]">
                        {c.sla}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#F5F8FF]">{c.label}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#AAB8D0]">{c.desc}</p>
                  </div>
                  <div className="mt-4 border-t border-white/10 pt-3 text-[11px] font-semibold text-[#AAB8D0]">
                    {c.dept}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. INTERACTIVE SMART CITY PREVIEW (REAL RECORDS ONLY) */}
      <section id="smart-city" className="gsap-reveal-section px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#00D9FF]">Geo-Spatial Transparency</span>
              <h2 className="mt-1 text-3xl font-black text-[#F5F8FF] sm:text-4xl">
                Interactive Smart City Preview
              </h2>
              <p className="mt-2 max-w-2xl text-xs sm:text-sm text-[#AAB8D0]">
                Live public complaints from Bengaluru wards with verified coordinates. Sign in to explore the full 3D MapLibre GIS map, heatmaps, and clustering.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#247BFF] to-[#00D9FF] px-4 py-2.5 text-xs font-bold text-white shadow-lg"
            >
              <MapPin className="h-4 w-4" />
              <span>Open Full 3D City Map</span>
            </Link>
          </div>

          {liveState.error ? (
            <div className="rounded-2xl border border-white/15 bg-white/5 p-6 text-xs text-[#AAB8D0]">
              Live complaint preview unavailable while backend is offline.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {liveState.recentIssues.map((iss) => (
                <div
                  key={iss.id}
                  className="rounded-2xl border border-white/15 bg-[#0A1226]/80 p-5 backdrop-blur-xl transition hover:border-[#00D9FF]/40"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-bold text-[#00D9FF]">#{iss.id} · {iss.priority}</span>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-semibold text-[#F5F8FF]">
                      {iss.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-[#F5F8FF] line-clamp-1">{iss.title}</h3>
                  <p className="mt-1 text-xs text-[#AAB8D0] line-clamp-2">{iss.description}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-[#AAB8D0]">
                    <span className="truncate">{iss.ward || iss.location}</span>
                    <span className="font-mono text-[#00D9FF]">
                      {iss.latitude != null && iss.longitude != null
                        ? `${Number(iss.latitude).toFixed(3)}, ${Number(iss.longitude).toFixed(3)}`
                        : "GPS unavailable"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* G & H. AI-POWERED ANALYTICS + DEPARTMENT PERFORMANCE */}
      <section id="analytics" className="gsap-reveal-section border-t border-white/10 bg-[#0A1226]/55 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#9874FF]">AI & Operations Intelligence</span>
              <h2 className="mt-1 text-3xl font-black text-[#F5F8FF] sm:text-4xl">
                City Analytics & Department Performance
              </h2>
            </div>
            <span className="rounded-full border border-[#9874FF]/35 bg-[#9874FF]/10 px-3 py-1 text-[11px] font-semibold text-[#F5F8FF]">
              Honest Triage: Deterministic Multilingual NLP Fallback + Admin Review
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/15 bg-[#050817]/80 p-6 backdrop-blur-xl">
              <h3 className="text-sm font-bold text-[#F5F8FF]">Complaints by Category (Live DB)</h3>
              <div className="mt-4 h-64 w-full">
                {liveState.categories.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={liveState.categories} margin={{ top: 10, right: 10, left: -18, bottom: 24 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                      <XAxis dataKey="label" angle={-20} textAnchor="end" tick={{ fill: "#AAB8D0", fontSize: 10 }} interval={0} />
                      <YAxis tick={{ fill: "#AAB8D0", fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: "#0A1226", border: "1px solid rgba(255,255,255,0.16)", borderRadius: 12, color: "#F5F8FF", fontSize: 12 }} />
                      <Bar dataKey="count" fill="#247BFF" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#AAB8D0]">
                    {liveState.loading ? "Loading category distribution..." : "Category chart unavailable"}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-[#050817]/80 p-6 backdrop-blur-xl">
              <h3 className="text-sm font-bold text-[#F5F8FF]">Monthly Reporting & Resolution Trend</h3>
              <div className="mt-4 h-64 w-full">
                {liveState.trend.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={liveState.trend} margin={{ top: 10, right: 10, left: -18, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: "#AAB8D0", fontSize: 10 }} />
                      <YAxis tick={{ fill: "#AAB8D0", fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: "#0A1226", border: "1px solid rgba(255,255,255,0.16)", borderRadius: 12, color: "#F5F8FF", fontSize: 12 }} />
                      <Line type="monotone" dataKey="count" stroke="#00D9FF" strokeWidth={2.5} name="Reported" />
                      <Line type="monotone" dataKey="resolved" stroke="#00D69A" strokeWidth={2.5} name="Resolved" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#AAB8D0]">
                    {liveState.loading ? "Loading monthly trend..." : "Trend chart unavailable"}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Department Performance Table */}
          {liveState.departments.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#050817]/80 p-5 backdrop-blur-xl">
              <h3 className="mb-4 text-sm font-bold text-[#F5F8FF]">Verified Department Performance</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[#AAB8D0]">
                      <th className="py-2.5 pr-4">Department</th>
                      <th className="py-2.5 px-4">Total</th>
                      <th className="py-2.5 px-4">Resolved</th>
                      <th className="py-2.5 px-4">In Progress</th>
                      <th className="py-2.5 pl-4">Resolution Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {liveState.departments.slice(0, 6).map((d) => (
                      <tr key={d.name}>
                        <td className="py-2.5 pr-4 font-semibold text-[#F5F8FF]">{d.name}</td>
                        <td className="py-2.5 px-4 text-[#AAB8D0]">{d.total}</td>
                        <td className="py-2.5 px-4 text-[#00D69A] font-bold">{d.resolved}</td>
                        <td className="py-2.5 px-4 text-[#00D9FF]">{d.inProgress}</td>
                        <td className="py-2.5 pl-4 font-bold text-[#F5F8FF]">{d.resolutionRate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* I. COMMUNITY PARTICIPATION */}
      <section id="community" className="gsap-reveal-section px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#00D69A]">Citizen Engagement</span>
              <h2 className="mt-1 text-3xl font-black text-[#F5F8FF] sm:text-4xl">Community Contributors</h2>
              <p className="mt-2 text-xs sm:text-sm text-[#AAB8D0]">
                Public civic impact leaderboard derived from verified reports, upvotes, and resolved issues. Personal contact data is never exposed.
              </p>
            </div>
            <Link to="/register" className="rounded-xl border border-[#00D69A]/40 bg-[#00D69A]/15 px-4 py-2.5 text-xs font-bold text-[#00D69A] hover:bg-[#00D69A]/25 transition">
              Join Community Portal →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {liveState.leaderboard.map((c, idx) => (
              <div key={c.id} className="rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-black text-[#FFB648]">
                    <Trophy className="h-3.5 w-3.5" /> #{idx + 1}
                  </span>
                  <span className="text-xs font-bold text-[#00D9FF]">{c.points} pts</span>
                </div>
                <p className="mt-2.5 text-sm font-bold text-[#F5F8FF] truncate">{c.name}</p>
                <p className="text-[11px] text-[#AAB8D0] truncate">{c.ward}</p>
                <div className="mt-3 flex items-center gap-2 text-[11px] text-[#AAB8D0]">
                  <Award className="h-3.5 w-3.5 text-[#00D69A]" />
                  <span>{c.reportsCount} reports · {c.resolvedCount} fixed</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* J. FAQ */}
      <section id="faqs" className="gsap-reveal-section border-t border-white/10 bg-[#0A1226]/50 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#00D9FF]">
              <HelpCircle className="h-3.5 w-3.5" /> Platform Guide
            </span>
            <h2 className="mt-2 text-3xl font-black text-[#F5F8FF] sm:text-4xl">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((f, idx) => {
              const open = openFaq === idx;
              return (
                <div key={idx} className="overflow-hidden rounded-2xl border border-white/15 bg-[#050817]/80 backdrop-blur-xl">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between p-5 text-left text-sm font-bold text-[#F5F8FF] hover:text-[#00D9FF] cursor-pointer"
                  >
                    <span>{f.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180 text-[#00D9FF]" : ""}`} />
                  </button>
                  {open && (
                    <div className="border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-[#AAB8D0] whitespace-pre-line">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* K. FOOTER */}
      <footer className="border-t border-white/10 bg-[#050817] px-4 pt-12 pb-8 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 pb-8 border-b border-white/10 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5">
                <Logo className="h-7 w-7" />
                <span className="text-lg font-black text-[#F5F8FF]">
                  CivicFix <span className="cf-gradient-text">AI</span>
                </span>
              </div>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#AAB8D0]">
                Building Smarter Cities, Together. Bengaluru-inspired smart city grievance management, 3D GIS visualization, and transparent municipal accountability.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F8FF] mb-3">Portals & Policies</h4>
              <ul className="space-y-2 text-xs text-[#AAB8D0]">
                <li><Link to="/login" className="hover:text-[#00D9FF]">Citizen / Official Sign In</Link></li>
                <li><Link to="/register" className="hover:text-[#00D9FF]">Citizen Registration</Link></li>
                <li>
                  <button type="button" onClick={() => setLegalModal("privacy")} className="hover:text-[#00D9FF] cursor-pointer">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setLegalModal("terms")} className="hover:text-[#00D9FF] cursor-pointer">
                    Terms & Conditions
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F8FF] mb-3">Municipal Helplines</h4>
              <ul className="space-y-1.5 text-xs font-mono text-[#AAB8D0]">
                <li>BBMP Central: <b className="text-[#F5F8FF]">1533 / 080-22660000</b></li>
                <li>BWSSB Water: <b className="text-[#F5F8FF]">1916</b></li>
                <li>BESCOM Power: <b className="text-[#F5F8FF]">1912</b></li>
                <li>Emergency: <b className="text-[#F5F8FF]">112</b></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#AAB8D0]">
            <p>© {new Date().getFullYear()} CivicFix AI. Building Smarter Cities, Together.</p>
            <p>JWT Role-Secured · Neon PostgreSQL · Glassmorphism UI</p>
          </div>
        </div>
      </footer>

      {/* Privacy / Terms Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#0A1226] p-6 text-[#F5F8FF] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold">
                {legalModal === "privacy" ? "CivicFix AI Privacy Policy" : "Terms & Conditions"}
              </h3>
              <button type="button" onClick={() => setLegalModal(null)} className="rounded-lg p-1 text-[#AAB8D0] hover:text-white cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#AAB8D0]">
              {legalModal === "privacy"
                ? "CivicFix AI collects only the details required to process municipal grievances (name, ward, complaint description, optional location coordinates, and uploaded evidence photos). Citizen email addresses and phone numbers are hidden from public feeds and leaderboards."
                : "CivicFix AI is an issue tracking and civic operations portal. Users agree to submit accurate public infrastructure reports and refrain from uploading unlawful or harmful content. Administrators retain authority to verify or reject reports."}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="rounded-xl bg-gradient-to-r from-[#247BFF] to-[#00D9FF] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
