import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import CitizenSidebar from "../components/CitizenSidebar.jsx";
import CitizenCityBackdrop from "../components/three/CitizenCityBackdrop.jsx";
import FilterBar from "../components/FilterBar.jsx";
import { StatusBadge, CategoryChip } from "../components/Badges.jsx";
import Confetti from "../components/Confetti.jsx";
import CountUp from "../components/CountUp.jsx";
import CitizenAdSection from "../components/CitizenAdCard.jsx";
import Logo from "../components/Logo.jsx";
import { apiError, fmtDate, issuePhoto, timeAgo } from "../utils.js";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  FileText,
  MapPin,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sun,
  ThumbsUp,
  Trophy,
  UserCircle,
  Users,
  Wrench,
  X,
} from "lucide-react";

const TIMELINE_STEPS = [
  { key: "PENDING_APPROVAL", label: "Reported" },
  { key: "OPEN", label: "Verified" },
  { key: "ASSIGNED", label: "Assigned" },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "RESOLVED", label: "Resolved" },
  { key: "CLOSED", label: "Citizen Verified" },
];

/* Contrast-audited Light + Dark semantic status pills */
const CITIZEN_STATUS_STYLE = {
  PENDING_APPROVAL: {
    label: "Pending",
    cls: "bg-[#FFC46B]/18 text-[#945900] dark:text-[#FFC46B] border-[#945900]/30 dark:border-[#FFC46B]/40",
  },
  OPEN: {
    label: "Reported",
    cls: "bg-[#5B8EFF]/16 text-[#245FCC] dark:text-[#5B8EFF] border-[#245FCC]/30 dark:border-[#5B8EFF]/40",
  },
  ASSIGNED: {
    label: "Assigned",
    cls: "bg-[#A58BFF]/16 text-[#704CC0] dark:text-[#A58BFF] border-[#704CC0]/30 dark:border-[#A58BFF]/40",
  },
  IN_PROGRESS: {
    label: "In Progress",
    cls: "bg-[#36D9F5]/16 text-[#087FAD] dark:text-[#36D9F5] border-[#087FAD]/30 dark:border-[#36D9F5]/40",
  },
  RESOLVED: {
    label: "Resolved",
    cls: "bg-[#39D6A0]/16 text-[#087F5B] dark:text-[#39D6A0] border-[#087F5B]/30 dark:border-[#39D6A0]/40",
  },
  CLOSED: {
    label: "Citizen Verified",
    cls: "bg-[#39D6A0]/16 text-[#087F5B] dark:text-[#39D6A0] border-[#087F5B]/30 dark:border-[#39D6A0]/40",
  },
  REJECTED: {
    label: "Rejected",
    cls: "bg-[#FF7185]/16 text-[#C12F48] dark:text-[#FF7185] border-[#C12F48]/30 dark:border-[#FF7185]/40",
  },
};

function ComplaintTimeline({ status }) {
  if (status === "REJECTED") {
    return (
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#C12F48]/30 dark:border-[#FF7185]/35 bg-[#FF7185]/10 px-3.5 py-2.5 text-xs font-medium text-[#C12F48] dark:text-[#FF7185]">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>This complaint was rejected during review. View details for moderator notes.</span>
      </div>
    );
  }

  const activeIdx = Math.max(0, TIMELINE_STEPS.findIndex((s) => s.key === status));

  return (
    <div className="mt-4 pt-3.5 border-t border-[var(--cp-border)] overflow-x-auto no-scrollbar">
      <div className="grid grid-cols-6 min-w-[460px] gap-2">
        {TIMELINE_STEPS.map((step, idx) => {
          const done = idx < activeIdx;
          const active = idx === activeIdx;
          return (
            <div key={step.key} className="flex flex-col items-center text-center gap-1.5">
              <div className="flex w-full items-center">
                <div
                  className={`h-0.5 flex-1 ${
                    idx === 0
                      ? "bg-transparent"
                      : done || active
                        ? "bg-[#245FCC] dark:bg-[#36D9F5]"
                        : "bg-[var(--cp-border)]"
                  }`}
                />
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#245FCC] dark:border-[#36D9F5] bg-[#245FCC] dark:bg-[#36D9F5] text-white dark:text-[#080D1C]"
                      : done
                        ? "border-[#087F5B] dark:border-[#39D6A0] bg-[#39D6A0]/18 text-[#087F5B] dark:text-[#39D6A0]"
                        : "border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] cf-text-muted"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <div
                  className={`h-0.5 flex-1 ${
                    idx === TIMELINE_STEPS.length - 1
                      ? "bg-transparent"
                      : done
                        ? "bg-[#087F5B] dark:bg-[#39D6A0]"
                        : "bg-[var(--cp-border)]"
                  }`}
                />
              </div>
              <span
                className={`text-xs leading-tight ${
                  active
                    ? "font-semibold text-[#245FCC] dark:text-[#36D9F5]"
                    : done
                      ? "font-medium cf-text-primary"
                      : "cf-text-muted"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get("tab") || "my-reports";
  const [activeTab, setActiveTab] = useState(
    initialTab === "nearby" || initialTab === "activity" ? "community" : initialTab
  );
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [statusQuickFilter, setStatusQuickFilter] = useState("ALL");
  const [filters, setFilters] = useState({
    q: "",
    category: "",
    status: "",
    priority: "",
    ward: "",
    department: "",
    from: "",
    to: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [myIssues, setMyIssues] = useState([]);
  const [communityIssues, setCommunityIssues] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [userStats, setUserStats] = useState(null);

  const [verifyModal, setVerifyModal] = useState(null);
  const [verifyFeedback, setVerifyFeedback] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [upvotingId, setUpvotingId] = useState(null);

  useEffect(() => {
    const paramTab = searchParams.get("tab");
    if (paramTab) {
      const normalized = paramTab === "nearby" || paramTab === "activity" ? "community" : paramTab;
      if (normalized !== activeTab) setActiveTab(normalized);
    }
  }, [searchParams, activeTab]);

  // Keep local theme button synced with <html> class changes from Navbar
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    setIsDark(nextDark);
    try {
      localStorage.setItem("cf-theme", nextDark ? "dark" : "light");
    } catch {}
  };

  const handleSelectSection = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === "my-reports" ? {} : { tab });
  };

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [mineRes, communityRes, leaderRes, notifRes] = await Promise.all([
        api.get("/issues/mine").catch(() => ({ data: { issues: [] } })),
        api.get("/issues?limit=18").catch(() => ({ data: { issues: [] } })),
        api.get("/stats/leaderboard").catch(() => ({ data: { leaderboard: [] } })),
        api.get("/notifications?limit=15").catch(() => ({ data: { notifications: [], unreadCount: 0 } })),
      ]);

      const mine = mineRes.data?.issues || (Array.isArray(mineRes.data) ? mineRes.data : []);
      setMyIssues(mine);

      const community = communityRes.data?.issues || (Array.isArray(communityRes.data) ? communityRes.data : []);
      setCommunityIssues(community);

      const leaders = leaderRes.data?.leaderboard || (Array.isArray(leaderRes.data) ? leaderRes.data : []);
      if (user?.id) {
        const meInBoard = leaders.find((l) => l.id === user.id || l.userId === user.id);
        setUserStats(meInBoard || leaderRes.data?.currentUser || null);
      }

      setNotifications(notifRes.data?.notifications || []);
      setUnreadCount(Number(notifRes.data?.unreadCount || 0));
    } catch (err) {
      setError(apiError(err, "Unable to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const myCounts = useMemo(() => {
    const counts = {
      ALL: myIssues.length,
      PENDING_APPROVAL: 0,
      OPEN: 0,
      ASSIGNED: 0,
      IN_PROGRESS: 0,
      RESOLVED: 0,
      CLOSED: 0,
      REJECTED: 0,
    };
    myIssues.forEach((issue) => {
      if (counts[issue.status] !== undefined) counts[issue.status] += 1;
    });
    return counts;
  }, [myIssues]);

  const openTotal = myCounts.PENDING_APPROVAL + myCounts.OPEN + myCounts.ASSIGNED;
  const resolvedTotal = myCounts.RESOLVED + myCounts.CLOSED;

  const civicPoints = useMemo(() => {
    if (typeof userStats?.points === "number") return userStats.points;
    if (typeof userStats?.score === "number") return userStats.score;
    return myIssues.length * 10 + resolvedTotal * 25;
  }, [userStats, myIssues.length, resolvedTotal]);

  const achievements = useMemo(() => {
    const earned = [];
    if (myIssues.length >= 1) earned.push("First Report Submitted");
    if (myIssues.length >= 5) earned.push("Neighborhood Scout (5+ Reports)");
    if (resolvedTotal >= 1) earned.push("Verified Resolution Contributor");
    return earned;
  }, [myIssues.length, resolvedTotal]);

  const filteredComplaints = useMemo(() => {
    return myIssues.filter((issue) => {
      const targetStatus = statusQuickFilter !== "ALL" ? statusQuickFilter : filters.status;
      if (targetStatus && issue.status !== targetStatus) return false;
      if (filters.category && issue.category !== filters.category) return false;
      if (filters.priority && issue.priority !== filters.priority) return false;
      if (filters.ward && issue.ward !== filters.ward) return false;
      if (filters.q) {
        const q = filters.q.toLowerCase();
        const hay = `${issue.title || ""} ${issue.description || ""} ${issue.location || ""} ${issue.ward || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [myIssues, statusQuickFilter, filters]);

  const handleUpvote = async (issueId) => {
    setUpvotingId(issueId);
    try {
      const res = await api.post(`/issues/${issueId}/upvote`);
      const nextVotes = res.data?.upvotes ?? res.data?.voteCount;
      const patch = (list) =>
        list.map((it) =>
          it.id === issueId
            ? {
                ...it,
                upvotes: typeof nextVotes === "number" ? nextVotes : (it.upvotes || 0) + 1,
                userVoted: res.data?.upvoted ?? !it.userVoted,
              }
            : it
        );
      setMyIssues(patch);
      setCommunityIssues(patch);
    } catch (err) {
      setError(apiError(err, "Unable to update vote."));
    } finally {
      setUpvotingId(null);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!verifyModal) return;
    setVerifying(true);
    setError("");
    try {
      const res = await api.patch(`/issues/${verifyModal.id}/verify`, {
        feedback: verifyFeedback.trim(),
      });
      const updated = res.data?.issue || res.data;
      setMyIssues((prev) =>
        prev.map((it) => (it.id === verifyModal.id ? { ...it, status: updated?.status || "CLOSED" } : it))
      );
      setVerifyModal(null);
      setVerifyFeedback("");
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } catch (err) {
      setError(apiError(err, "Unable to verify resolution."));
    } finally {
      setVerifying(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
      setUnreadCount(0);
    } catch (err) {
      setError(apiError(err, "Unable to mark notifications read."));
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ["ID", "Title", "Category", "Status", "Ward", "Created"],
      ...filteredComplaints.map((i) => [
        i.id,
        `"${String(i.title || "").replace(/"/g, '""')}"`,
        i.category,
        i.status,
        `"${String(i.ward || "").replace(/"/g, '""')}"`,
        i.createdAt,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `civicfix-complaints-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const firstName = (user?.name || "Citizen").trim();
  const initials = firstName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      {showConfetti && <Confetti count={55} />}

      <div className="mx-auto max-w-[1380px]">
        {(user?.role === "ADMIN" || user?.role === "ENGINEER") && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl cf-aurora-panel px-4 py-3 text-sm">
            <span className="cf-text-secondary">
              Viewing Citizen Portal preview as <strong className="cf-text-primary">{user.role}</strong>.
            </span>
            <Link
              to={user.role === "ADMIN" ? "/admin" : "/engineer"}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#245FCC] dark:bg-[#5B8EFF] px-3.5 py-2 text-xs font-semibold text-white dark:text-[#080D1C]"
            >
              Return to Role Console <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <CitizenSidebar
            activeSection={activeTab}
            onSelectSection={handleSelectSection}
            counts={{
              myIssues: myIssues.length,
              notifications: unreadCount,
            }}
          />

          <main className="min-w-0 flex-1 w-full space-y-8">
            {/* 1. CLEAN CITIZEN DASHBOARD HEADER */}
            <header className="cf-aurora-panel rounded-2xl p-5 sm:p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Logo size="sm" />
                    <span className="text-xs font-semibold uppercase tracking-wider cf-text-muted">
                      CivicFix AI
                    </span>
                    {user?.ward && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-2.5 py-0.5 text-xs font-medium text-[#245FCC] dark:text-[#36D9F5]">
                        <MapPin className="h-3.5 w-3.5" />
                        {user.ward}
                      </span>
                    )}
                  </div>
                  <h1 className="text-[28px] sm:text-[34px] font-bold leading-tight cf-text-primary">
                    Welcome back, <span className="cf-grad-primary">{firstName}</span>
                  </h1>
                  <p className="text-sm sm:text-base cf-text-secondary">
                    Together, we&apos;re building a cleaner, safer and smarter city.
                  </p>
                </div>

                {/* Single Header Controls: Notifications, Theme Switcher, Profile */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectSection("notifications")}
                    aria-label="Open notifications"
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-3.5 text-xs font-semibold cf-text-primary hover:border-[#245FCC] dark:hover:border-[#36D9F5] transition cursor-pointer"
                  >
                    <Bell className="h-4 w-4 text-[#245FCC] dark:text-[#36D9F5]" />
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-[#245FCC] dark:bg-[#5B8EFF] px-2 py-0.5 text-xs font-semibold text-white dark:text-[#080D1C]">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] cf-text-primary hover:border-[#245FCC] dark:hover:border-[#36D9F5] transition cursor-pointer"
                    title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                  >
                    {isDark ? <Sun className="h-4 w-4 text-[#FFC46B]" /> : <Moon className="h-4 w-4 text-[#245FCC]" />}
                  </button>

                  <Link
                    to="/profile"
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-3 text-xs font-semibold cf-text-primary hover:border-[#245FCC] dark:hover:border-[#36D9F5] transition"
                  >
                    <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-lg bg-[#245FCC] dark:bg-[#5B8EFF] text-xs font-bold text-white dark:text-[#080D1C]">
                      {user?.avatarUrl ? (
                        <img src={user.avatarUrl} alt={firstName} className="h-full w-full object-cover" />
                      ) : (
                        initials
                      )}
                    </span>
                    <span className="hidden sm:inline">Profile</span>
                  </Link>
                </div>
              </div>
            </header>

            {error && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-xl border border-[#C12F48]/40 dark:border-[#FF7185]/40 bg-[#FF7185]/12 px-4 py-3 text-sm font-medium text-[#C12F48] dark:text-[#FF7185]"
              >
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </span>
                <button type="button" onClick={() => setError("")} aria-label="Dismiss error" className="cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* DASHBOARD HOME TAB */}
            {activeTab === "my-reports" && (
              <div className="space-y-8">
                {/* 2. HERO SECTION (Clean, Bengaluru-inspired, one primary CTA + one secondary link) */}
                <section aria-label="Citizen hero overview" className="cf-aurora-elevated rounded-2xl p-6 sm:p-8">
                  <div className="grid items-center gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7 space-y-4">
                      <h2 className="text-[24px] sm:text-[32px] font-bold leading-snug cf-text-primary">
                        Your City. Your Voice. <span className="cf-grad-primary">Your Impact.</span>
                      </h2>
                      <p className="max-w-xl text-sm sm:text-base leading-relaxed cf-text-secondary">
                        Report civic problems, track improvements and help make your neighborhood better.
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Link
                          to="/report"
                          className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#245FCC] to-[#087FAD] dark:from-[#5B8EFF] dark:to-[#36D9F5] px-5 text-sm font-semibold text-white dark:text-[#080D1C] shadow-md transition hover:brightness-110"
                        >
                          <PlusCircle className="h-4 w-4" />
                          <span>Report an Issue</span>
                        </Link>
                        <Link
                          to="/map"
                          className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-5 text-sm font-semibold cf-text-primary hover:border-[#245FCC] dark:hover:border-[#36D9F5] transition"
                        >
                          <Compass className="h-4 w-4 text-[#245FCC] dark:text-[#36D9F5]" />
                          <span>Explore City Map</span>
                        </Link>
                      </div>
                    </div>

                    <div className="lg:col-span-5 h-[210px] sm:h-[230px]">
                      <CitizenCityBackdrop />
                    </div>
                  </div>
                </section>

                {/* 3. FOUR CLEAN DASHBOARD STATISTICS CARDS (Blue, Amber, Purple, Emerald) */}
                <section aria-label="Report summary statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {/* Total Reports -> Blue */}
                  <div className="cf-aurora-panel cf-aurora-hover rounded-2xl p-5 border-t-2 border-t-[#245FCC] dark:border-t-[#5B8EFF]">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold cf-text-secondary">Total Reports</span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B8EFF]/15 text-[#245FCC] dark:text-[#5B8EFF]">
                        <FileText className="h-5 w-5" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold cf-text-primary">
                      <CountUp value={myIssues.length} />
                    </p>
                    <p className="mt-1 text-xs cf-text-muted">Submitted under your account</p>
                  </div>

                  {/* Open Issues -> Amber */}
                  <div className="cf-aurora-panel cf-aurora-hover rounded-2xl p-5 border-t-2 border-t-[#945900] dark:border-t-[#FFC46B]">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold cf-text-secondary">Open Issues</span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFC46B]/18 text-[#945900] dark:text-[#FFC46B]">
                        <Clock className="h-5 w-5" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold cf-text-primary">
                      <CountUp value={openTotal} />
                    </p>
                    <p className="mt-1 text-xs cf-text-muted">Pending review or assigned</p>
                  </div>

                  {/* In Progress -> Purple */}
                  <div className="cf-aurora-panel cf-aurora-hover rounded-2xl p-5 border-t-2 border-t-[#704CC0] dark:border-t-[#A58BFF]">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold cf-text-secondary">In Progress</span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A58BFF]/18 text-[#704CC0] dark:text-[#A58BFF]">
                        <Wrench className="h-5 w-5" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold cf-text-primary">
                      <CountUp value={myCounts.IN_PROGRESS} />
                    </p>
                    <p className="mt-1 text-xs cf-text-muted">Active field work underway</p>
                  </div>

                  {/* Resolved -> Emerald */}
                  <div className="cf-aurora-panel cf-aurora-hover rounded-2xl p-5 border-t-2 border-t-[#087F5B] dark:border-t-[#39D6A0]">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold cf-text-secondary">Resolved</span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#39D6A0]/18 text-[#087F5B] dark:text-[#39D6A0]">
                        <CheckCircle2 className="h-5 w-5" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold cf-text-primary">
                      <CountUp value={resolvedTotal} />
                    </p>
                    <p className="mt-1 text-xs cf-text-muted">Completed or citizen verified</p>
                  </div>
                </section>

                {/* 4. QUICK ACTIONS (Four single-purpose cards) */}
                <section aria-label="Quick actions" className="space-y-3">
                  <h2 className="text-[21px] sm:text-[24px] font-semibold cf-text-primary">
                    Quick Actions
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <Link
                      to="/report"
                      className="cf-aurora-panel cf-aurora-hover rounded-2xl p-5 flex flex-col justify-between gap-3 group"
                    >
                      <div className="space-y-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5B8EFF]/15 text-[#245FCC] dark:text-[#5B8EFF]">
                          <PlusCircle className="h-5 w-5" />
                        </span>
                        <h3 className="text-base font-semibold cf-text-primary">Report an Issue</h3>
                        <p className="text-sm cf-text-secondary">
                          Submit a photo and location for road, lighting, or sanitation faults.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#245FCC] dark:text-[#5B8EFF] group-hover:underline">
                        Open form <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleSelectSection("complaints")}
                      className="cf-aurora-panel cf-aurora-hover rounded-2xl p-5 flex flex-col justify-between gap-3 text-left group cursor-pointer"
                    >
                      <div className="space-y-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#36D9F5]/15 text-[#087FAD] dark:text-[#36D9F5]">
                          <FileText className="h-5 w-5" />
                        </span>
                        <h3 className="text-base font-semibold cf-text-primary">View My Complaints</h3>
                        <p className="text-sm cf-text-secondary">
                          Filter submitted reports and inspect engineer verification steps.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#087FAD] dark:text-[#36D9F5] group-hover:underline">
                        See complaints <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </button>

                    <Link
                      to="/map"
                      className="cf-aurora-panel cf-aurora-hover rounded-2xl p-5 flex flex-col justify-between gap-3 group"
                    >
                      <div className="space-y-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A58BFF]/15 text-[#704CC0] dark:text-[#A58BFF]">
                          <MapPin className="h-5 w-5" />
                        </span>
                        <h3 className="text-base font-semibold cf-text-primary">Explore City Map</h3>
                        <p className="text-sm cf-text-secondary">
                          Inspect live Bengaluru ward reports on the interactive city map.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#704CC0] dark:text-[#A58BFF] group-hover:underline">
                        Open map <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleSelectSection("community")}
                      className="cf-aurora-panel cf-aurora-hover rounded-2xl p-5 flex flex-col justify-between gap-3 text-left group cursor-pointer"
                    >
                      <div className="space-y-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#39D6A0]/15 text-[#087F5B] dark:text-[#39D6A0]">
                          <Users className="h-5 w-5" />
                        </span>
                        <h3 className="text-base font-semibold cf-text-primary">Community</h3>
                        <p className="text-sm cf-text-secondary">
                          Browse recent neighborhood reports and upvote priority repairs.
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#087F5B] dark:text-[#39D6A0] group-hover:underline">
                        Browse feed <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  </div>
                </section>

                {/* 5. RECENT COMPLAINTS & TIMELINE (Shows latest 4 complaints + single "View All Complaints" action) */}
                <section aria-label="Recent complaints" className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-[21px] sm:text-[24px] font-semibold cf-text-primary">
                        Recent Complaints
                      </h2>
                      <p className="text-sm cf-text-secondary">
                        Latest updates and resolution timelines from your reported grievances.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("complaints")}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-4 text-xs font-semibold text-[#245FCC] dark:text-[#5B8EFF] hover:border-[#245FCC] dark:hover:border-[#36D9F5] transition cursor-pointer"
                    >
                      <span>View All Complaints</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {loading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="cf-aurora-panel h-36 animate-pulse rounded-2xl" />
                      ))}
                    </div>
                  ) : myIssues.length === 0 ? (
                    <div className="cf-aurora-panel rounded-2xl p-8 text-center space-y-3">
                      <p className="text-base font-semibold cf-text-primary">No complaints filed yet</p>
                      <p className="text-sm cf-text-secondary">
                        Once you report an issue, its live 6-stage progress timeline will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {myIssues.slice(0, 4).map((issue) => {
                        const statusMeta = CITIZEN_STATUS_STYLE[issue.status] || CITIZEN_STATUS_STYLE.OPEN;
                        return (
                          <article key={issue.id} className="cf-aurora-panel rounded-2xl p-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-semibold text-[#245FCC] dark:text-[#36D9F5]">
                                    #{issue.id}
                                  </span>
                                  <CategoryChip category={issue.category} small />
                                  <span className="text-xs cf-text-muted">{fmtDate(issue.createdAt)}</span>
                                </div>
                                <h3 className="text-base sm:text-[18px] font-semibold cf-text-primary truncate">
                                  {issue.title}
                                </h3>
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                <span
                                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.cls}`}
                                >
                                  {statusMeta.label}
                                </span>

                                {issue.status === "RESOLVED" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setVerifyModal(issue);
                                      setVerifyFeedback("");
                                    }}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#087F5B] dark:bg-[#39D6A0] px-3.5 text-xs font-semibold text-white dark:text-[#080D1C] cursor-pointer"
                                  >
                                    <ShieldCheck className="h-4 w-4" />
                                    Verify Fix
                                  </button>
                                )}

                                <Link
                                  to={`/issues/${issue.id}`}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-3.5 text-xs font-semibold cf-text-primary hover:border-[#245FCC] dark:hover:border-[#36D9F5] transition"
                                >
                                  <span>View Details</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            </div>

                            <ComplaintTimeline status={issue.status} />
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 6. CIVIC POINTS & PROFILE + COMPACT NOTIFICATIONS PANEL */}
                <section aria-label="Civic profile and notifications" className="grid gap-6 lg:grid-cols-12">
                  {/* Combined Civic Points & Profile Card */}
                  <div className="cf-aurora-panel lg:col-span-6 rounded-2xl p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-[21px] font-semibold cf-text-primary">
                          Civic Points &amp; Profile
                        </h2>
                        <Link
                          to="/profile"
                          className="text-xs font-semibold text-[#245FCC] dark:text-[#5B8EFF] hover:underline"
                        >
                          Manage Profile
                        </Link>
                      </div>

                      <div className="flex items-center gap-4 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] p-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#245FCC] dark:bg-[#5B8EFF] text-sm font-bold text-white dark:text-[#080D1C]">
                          {user?.avatarUrl ? (
                            <img src={user.avatarUrl} alt={firstName} className="h-full w-full object-cover" />
                          ) : (
                            initials
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-semibold cf-text-primary">{user?.name}</p>
                          <p className="truncate text-xs cf-text-secondary">
                            {user?.ward || "Ward not set"} · {myIssues.length} reports submitted
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xl font-bold text-[#087F5B] dark:text-[#39D6A0]">{civicPoints}</p>
                          <p className="text-xs cf-text-muted">Civic Points</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider cf-text-muted mb-2">
                          Unlocked Achievements
                        </p>
                        {achievements.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {achievements.map((badge) => (
                              <span
                                key={badge}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-3 py-1.5 text-xs font-medium cf-text-primary"
                              >
                                <Trophy className="h-3.5 w-3.5 text-[#945900] dark:text-[#FFC46B]" />
                                {badge}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm cf-text-secondary">
                            Submit and verify issues to unlock neighborhood civic achievements.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Compact Notification Panel */}
                  <div className="cf-aurora-panel lg:col-span-6 rounded-2xl p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-[21px] font-semibold cf-text-primary flex items-center gap-2">
                          <Bell className="h-5 w-5 text-[#245FCC] dark:text-[#36D9F5]" />
                          Notifications
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleSelectSection("notifications")}
                          className="text-xs font-semibold text-[#245FCC] dark:text-[#5B8EFF] hover:underline cursor-pointer"
                        >
                          View All
                        </button>
                      </div>

                      {notifications.length === 0 ? (
                        <p className="text-sm cf-text-secondary py-6">
                          You are all caught up. Recent updates will appear here.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {notifications.slice(0, 4).map((item) => (
                            <Link
                              key={item.id}
                              to={item.link || "/dashboard"}
                              className="flex items-start gap-3 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] p-3 hover:border-[#245FCC] dark:hover:border-[#36D9F5] transition"
                            >
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#5B8EFF]/15 text-[#245FCC] dark:text-[#5B8EFF]">
                                <Bell className="h-4 w-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="truncate text-sm font-semibold cf-text-primary">{item.title}</p>
                                  {item.unread && (
                                    <span
                                      aria-label="Unread"
                                      className="h-2 w-2 shrink-0 rounded-full bg-[#245FCC] dark:bg-[#36D9F5]"
                                    />
                                  )}
                                </div>
                                <p className="truncate text-xs cf-text-secondary mt-0.5">{item.message}</p>
                                {item.time && (
                                  <p className="text-xs cf-text-muted mt-1">{timeAgo(item.time)}</p>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* Citizen-only sponsored broadcasts */}
                {user?.role === "USER" && (
                  <section aria-label="Citizen civic broadcasts">
                    <CitizenAdSection placement="DASHBOARD" compact />
                  </section>
                )}
              </div>
            )}

            {/* ALL MY COMPLAINTS VIEW */}
            {activeTab === "complaints" && (
              <section aria-label="All citizen complaints" className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[22px] sm:text-[26px] font-bold cf-text-primary">
                      My Complaints ({filteredComplaints.length})
                    </h2>
                    <p className="text-sm cf-text-secondary">
                      Filter by category, status, ward, or keyword across your complete history.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredComplaints.length === 0}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-4 text-xs font-semibold cf-text-primary disabled:opacity-45 cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-[#245FCC] dark:text-[#36D9F5]" />
                    Export CSV
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "ALL", label: `All (${myCounts.ALL})` },
                    { id: "PENDING_APPROVAL", label: `Pending (${myCounts.PENDING_APPROVAL})` },
                    { id: "OPEN", label: `Reported (${myCounts.OPEN})` },
                    { id: "ASSIGNED", label: `Assigned (${myCounts.ASSIGNED})` },
                    { id: "IN_PROGRESS", label: `In Progress (${myCounts.IN_PROGRESS})` },
                    { id: "RESOLVED", label: `Resolved (${myCounts.RESOLVED})` },
                    { id: "CLOSED", label: `Verified (${myCounts.CLOSED})` },
                  ].map((pill) => {
                    const active = statusQuickFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setStatusQuickFilter(pill.id)}
                        className={`h-9 rounded-xl px-3.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-[#245FCC] dark:bg-[#5B8EFF] text-white dark:text-[#080D1C]"
                            : "border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] cf-text-secondary hover:cf-text-primary"
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>

                <FilterBar
                  filters={filters}
                  onChange={setFilters}
                  onReset={() => {
                    setStatusQuickFilter("ALL");
                    setFilters({
                      q: "",
                      category: "",
                      status: "",
                      priority: "",
                      ward: "",
                      department: "",
                      from: "",
                      to: "",
                    });
                  }}
                />

                {filteredComplaints.length === 0 ? (
                  <div className="cf-aurora-panel rounded-2xl p-10 text-center space-y-2">
                    <p className="text-base font-semibold cf-text-primary">No matching complaints found</p>
                    <p className="text-sm cf-text-secondary">Try clearing one or more filters above.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredComplaints.map((issue) => {
                      const statusMeta = CITIZEN_STATUS_STYLE[issue.status] || CITIZEN_STATUS_STYLE.OPEN;
                      const thumb = issuePhoto(issue);
                      return (
                        <article key={issue.id} className="cf-aurora-panel rounded-2xl p-5">
                          <div className="flex flex-col sm:flex-row gap-4">
                            {thumb && (
                              <Link
                                to={`/issues/${issue.id}`}
                                className="h-32 sm:h-24 sm:w-32 shrink-0 overflow-hidden rounded-xl border border-[var(--cp-border)]"
                              >
                                <img src={thumb} alt={issue.title} loading="lazy" className="h-full w-full object-cover" />
                              </Link>
                            )}
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-semibold text-[#245FCC] dark:text-[#36D9F5]">
                                    #{issue.id}
                                  </span>
                                  <CategoryChip category={issue.category} small />
                                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.cls}`}>
                                    {statusMeta.label}
                                  </span>
                                </div>
                                <span className="text-xs cf-text-muted">{fmtDate(issue.createdAt)}</span>
                              </div>
                              <Link to={`/issues/${issue.id}`} className="block text-base font-semibold cf-text-primary hover:underline">
                                {issue.title}
                              </Link>
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <span className="text-xs cf-text-secondary flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5 text-[#087FAD] dark:text-[#36D9F5]" />
                                  {issue.ward || issue.location || "Bengaluru"}
                                </span>
                                <div className="flex items-center gap-2">
                                  {issue.status === "RESOLVED" && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setVerifyModal(issue);
                                        setVerifyFeedback("");
                                      }}
                                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#087F5B] dark:bg-[#39D6A0] px-3 text-xs font-semibold text-white dark:text-[#080D1C] cursor-pointer"
                                    >
                                      <ShieldCheck className="h-3.5 w-3.5" />
                                      Verify Fix
                                    </button>
                                  )}
                                  <Link
                                    to={`/issues/${issue.id}`}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-3 text-xs font-semibold cf-text-primary"
                                  >
                                    View Details <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                          <ComplaintTimeline status={issue.status} />
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* COMMUNITY TAB */}
            {activeTab === "community" && (
              <section aria-label="Community grievances" className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[22px] sm:text-[26px] font-bold cf-text-primary">
                      Community Feed
                    </h2>
                    <p className="text-sm cf-text-secondary">
                      Recent grievances reported across Bengaluru wards. Upvote issues to help prioritize repairs.
                    </p>
                  </div>
                  <Link
                    to="/issues"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-4 text-xs font-semibold text-[#245FCC] dark:text-[#5B8EFF]"
                  >
                    Open Full Public Feed <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {communityIssues.map((issue) => (
                    <article key={issue.id} className="cf-aurora-panel rounded-2xl p-5 flex flex-col justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge status={issue.status} size="sm" />
                          <span className="text-xs cf-text-muted">{timeAgo(issue.createdAt)}</span>
                        </div>
                        <Link to={`/issues/${issue.id}`} className="block text-base font-semibold cf-text-primary hover:underline">
                          #{issue.id} · {issue.title}
                        </Link>
                        <p className="text-xs cf-text-secondary flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#087FAD] dark:text-[#36D9F5]" />
                          {issue.ward || issue.location || "Bengaluru"}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--cp-border)] pt-3">
                        <button
                          type="button"
                          onClick={() => handleUpvote(issue.id)}
                          disabled={upvotingId === issue.id}
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-3 text-xs font-semibold cf-text-primary hover:border-[#245FCC] dark:hover:border-[#36D9F5] transition cursor-pointer"
                        >
                          <ThumbsUp className="h-3.5 w-3.5 text-[#245FCC] dark:text-[#36D9F5]" />
                          <span>{issue.upvotes ?? 0} Upvotes</span>
                        </button>
                        <Link
                          to={`/issues/${issue.id}`}
                          className="text-xs font-semibold text-[#245FCC] dark:text-[#5B8EFF] hover:underline"
                        >
                          View Details
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* FULL NOTIFICATIONS TAB */}
            {activeTab === "notifications" && (
              <section aria-label="All notifications" className="cf-aurora-panel rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[22px] sm:text-[26px] font-bold cf-text-primary">
                      Notification Center
                    </h2>
                    <p className="text-sm cf-text-secondary">
                      Status transitions and community updates on your submitted grievances.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] px-4 text-xs font-semibold text-[#245FCC] dark:text-[#36D9F5] cursor-pointer"
                  >
                    <CheckCheck className="h-4 w-4" />
                    Mark All Read
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <p className="text-sm cf-text-secondary py-6">No notifications available.</p>
                ) : (
                  <div className="space-y-3">
                    {notifications.map((n) => (
                      <Link
                        key={n.id}
                        to={n.link || "/dashboard"}
                        className="flex items-start justify-between gap-4 rounded-xl border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] p-4 hover:border-[#245FCC] dark:hover:border-[#36D9F5] transition"
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#5B8EFF]/15 text-[#245FCC] dark:text-[#5B8EFF]">
                            <Bell className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold cf-text-primary">{n.title}</p>
                            <p className="mt-0.5 text-xs cf-text-secondary">{n.message}</p>
                            {n.time && (
                              <p className="mt-1 text-xs cf-text-muted">
                                {fmtDate(n.time)} · {timeAgo(n.time)}
                              </p>
                            )}
                          </div>
                        </div>
                        {n.unread && (
                          <span
                            aria-label="Unread"
                            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#245FCC] dark:bg-[#36D9F5]"
                          />
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            )}
          </main>
        </div>
      </div>

      {/* Citizen Resolution Verification Modal */}
      {verifyModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="cf-aurora-elevated w-full max-w-md rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold cf-text-primary">Verify Issue Resolution</h3>
                <p className="text-sm cf-text-secondary mt-1">
                  Confirm that <strong>#{verifyModal.id} · {verifyModal.title}</strong> has been resolved satisfactorily.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVerifyModal(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 cf-text-muted hover:cf-text-primary cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleVerifySubmit} className="space-y-4">
              <textarea
                rows={3}
                value={verifyFeedback}
                onChange={(e) => setVerifyFeedback(e.target.value)}
                placeholder="Optional feedback on the repair quality..."
                className="cf-aurora-input w-full rounded-xl p-3 text-sm outline-none"
              />
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setVerifyModal(null)}
                  className="h-10 rounded-xl border border-[var(--cp-border)] px-4 text-xs font-semibold cf-text-secondary cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifying}
                  className="h-10 rounded-xl bg-[#087F5B] dark:bg-[#39D6A0] px-4 text-xs font-semibold text-white dark:text-[#080D1C] disabled:opacity-60 cursor-pointer"
                >
                  {verifying ? "Confirming..." : "Confirm & Close Issue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
