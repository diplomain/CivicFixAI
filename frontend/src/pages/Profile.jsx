import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { usePWA } from "../context/PWAContext.jsx";
import { StatusBadge, PriorityBadge, CategoryChip } from "../components/Badges.jsx";
import LanguageSelector from "../components/LanguageSelector.jsx";
import { fmtDate, timeAgo, apiError, WARDS, CATEGORY_LABELS, CATEGORY_EMOJI } from "../utils.js";
import {
  Sprout,
  Search,
  ShieldCheck,
  Trophy,
  CheckCircle2,
  HardHat,
  FileText,
  MapPin,
  XCircle,
  ThumbsUp,
  ArrowRight,
  Smartphone,
  Download,
  Camera,
} from "lucide-react";

export default function Profile() {
  const { t } = useTranslation();
  const { user, setProfile, isAdmin, isEngineer } = useAuth();
  const { isInstalled, isInstallable, installApp, openInstructions } = usePWA();
  const [form, setForm] = useState({ name: "", phone: "", ward: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [myIssues, setMyIssues] = useState(null);
  const [expandedIssue, setExpandedIssue] = useState(null);
  const [userStats, setUserStats] = useState({ points: 0, rank: "Civic Citizen", badges: [] });

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || "", phone: user.phone || "", ward: user.ward || "" });
    }
  }, [user]);

  const loadMyIssues = useCallback(async () => {
    try {
      const { data } = await api.get("/issues/mine");
      const list = data.issues || [];
      setMyIssues(list);

      // Compute points and badges
      const count = list.length;
      const verified = list.filter((i) => i.status === "RESOLVED" || i.status === "CLOSED").length;
      const totalPoints = count * 10 + verified * 25;

      const badges = [];
      if (count >= 1) badges.push({ id: "first", name: "First Responder", icon: Sprout, desc: "Reported first civic issue" });
      if (count >= 5) badges.push({ id: "scout", name: "Neighborhood Scout", icon: Search, desc: "5+ issues reported" });
      if (verified >= 1) badges.push({ id: "solver", name: "Problem Solver", icon: ShieldCheck, desc: "Had an issue verified resolved" });
      if (totalPoints >= 100) badges.push({ id: "champion", name: "City Champion", icon: Trophy, desc: "100+ civic contribution points" });

      let rank = "Active Citizen";
      if (totalPoints >= 100) rank = "Master City Guardian";
      else if (totalPoints >= 50) rank = "Ward Champion";
      else if (totalPoints >= 20) rank = "Civic Contributor";

      setUserStats({ points: totalPoints, rank, badges });
    } catch (err) {
      setError(apiError(err));
    }
  }, []);

  useEffect(() => {
    if (user) loadMyIssues();
  }, [user, loadMyIssues]);

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const { data } = await api.put(`/users/${user.id}`, {
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        ward: form.ward || null,
      });
      setProfile({ ...user, ...data.user });
      setMessage("Profile updated successfully");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarBusy(true);
    setMessage("");
    setError("");
    try {
      const fd = new FormData();
      fd.append("avatar", file, file.name);
      const { data } = await api.post(`/users/${user.id}/avatar`, fd);
      setProfile({ ...user, ...data.user });
      setMessage("Profile picture updated successfully");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setAvatarBusy(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 text-[#17243B] dark:text-[#F5F7FF]">
      {/* Page Header */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#245FCC]/25 dark:border-[#5B8EFF]/30 bg-[#5B8EFF]/12 px-3 py-1 text-xs font-semibold text-[#245FCC] dark:text-[#5B8EFF]">
          Citizen ID #{user.id} · {t("auth.verified", "Verified Profile")}
        </div>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl text-[#17243B] dark:text-[#F5F7FF]">
          {t("profile.title", "Citizen Profile & Settings")}
        </h1>
        <p className="mt-1 text-sm text-[#475872] dark:text-[#C0CADB]">
          {t("profile.subtitle", "Manage your contact information, language preference, and track all your civic contributions.")}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Profile Card + Edit Details (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* User Card */}
          <div className="cf-glass rounded-2xl border border-[#1E3255]/15 dark:border-white/14 bg-white/90 dark:bg-[#151F36]/85 backdrop-blur-xl shadow-xl overflow-hidden">
            {/* Header banner */}
            <div className="relative isolate overflow-hidden bg-gradient-to-r from-[#245FCC] via-[#087FAD] to-[#704CC0] px-6 py-6 text-white">
              <div className="flex items-center gap-4">
                <label className="relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-white/20 text-2xl font-black text-white backdrop-blur border border-white/30 group" title="Upload profile picture">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                    <Camera className="h-5 w-5 text-white" />
                  </span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} disabled={avatarBusy} className="hidden" />
                </label>
                <div className="min-w-0">
                  <p className="truncate text-xl font-black">{user.name}</p>
                  <p className="truncate text-xs text-blue-100">{user.email}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border border-white/30">
                      {t(`roles.${user.role}`, user.role)}
                    </span>
                    <span className="rounded-full bg-cyan-400/20 px-2.5 py-0.5 text-[10px] font-bold text-cyan-200 border border-cyan-400/30">
                      {userStats.rank}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contribution Points & Badges */}
            <div className="border-b border-[#1E3255]/12 dark:border-white/10 p-5 bg-[#EAF0F9]/70 dark:bg-[#10182D]/60">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#697B94] dark:text-[#91A0B9]">{t("profile.civicPoints", "Civic Fix Points")}</p>
                  <p className="text-2xl font-bold text-[#087FAD] dark:text-[#36D9F5]">{userStats.points} PTS</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#697B94] dark:text-[#91A0B9]">{t("dashboard.myReports", "Reports Filed")}</p>
                  <p className="text-xl font-bold text-[#17243B] dark:text-[#F5F7FF]">{myIssues?.length || 0}</p>
                </div>
              </div>

              {/* Earned Badges */}
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#697B94] dark:text-[#91A0B9] mb-2">{t("profile.badgesEarned", "Earned Badges")}</p>
                <div className="flex flex-wrap gap-2">
                  {userStats.badges.map((b) => {
                    const BadgeIcon = b.icon || Trophy;
                    return (
                      <span
                        key={b.id}
                        title={b.desc}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3255]/15 dark:border-white/12 bg-white dark:bg-[#151F36] px-2.5 py-1 text-xs font-semibold text-[#17243B] dark:text-[#F5F7FF]"
                      >
                        <BadgeIcon className="h-3.5 w-3.5 text-[#245FCC] dark:text-[#36D9F5]" />
                        <span>{b.name}</span>
                      </span>
                    );
                  })}
                  {userStats.badges.length === 0 && (
                    <span className="text-xs text-[#697B94] dark:text-[#91A0B9]">Report issues to unlock achievement badges!</span>
                  )}
                </div>
              </div>
            </div>

            {/* Language Preference Section */}
            <div className="border-b border-[#1E3255]/12 dark:border-white/10 p-5">
              <p className="text-xs font-bold text-[#17243B] dark:text-[#F5F7FF] mb-1 flex items-center gap-2">
                <span>{t("profile.preferredLanguage", "Interface Language Preference")}</span>
              </p>
              <p className="text-xs text-[#475872] dark:text-[#C0CADB] mb-3">
                {t("profile.languageHelp", "Select your primary language for the CivicFix portal, dashboards, and AI assistant.")}
              </p>
              <LanguageSelector variant="settings" />
            </div>

            {/* CivicFix Mobile App (PWA) Section */}
            <div className="border-b border-[#1E3255]/12 dark:border-white/10 p-5 bg-[#EAF0F9]/50 dark:bg-[#10182D]/40">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-[#245FCC] dark:text-[#36D9F5]" />
                  <span className="text-xs font-bold text-[#17243B] dark:text-[#F5F7FF]">CivicFix Mobile App</span>
                </div>
              </div>
              <p className="text-xs text-[#475872] dark:text-[#C0CADB] mb-3">
                Install CivicFix directly on your device home screen for fast access and offline safety.
              </p>

              {isInstalled ? (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30 p-3 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Installed as Standalone App on this device</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={installApp}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/25 transition hover:opacity-95 active:scale-98 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Install App on Android / OPPO F11 Pro</span>
                  </button>
                  <button
                    type="button"
                    onClick={openInstructions}
                    className="w-full text-center text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 transition py-1 cursor-pointer"
                  >
                    View Installation Guide & Troubleshooting →
                  </button>
                </div>
              )}
            </div>

            {/* Profile Form */}
            <div className="p-6">
              {message && (
                <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs font-semibold text-emerald-300">
                  {message}
                </div>
              )}
              {error && (
                <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs font-semibold text-rose-300">
                  {error}
                </div>
              )}

              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#475872] dark:text-[#C0CADB]" htmlFor="pname">
                    {t("auth.name", "Full Name")}
                  </label>
                  <input
                    id="pname"
                    className="w-full rounded-xl border border-[#1E3255]/15 dark:border-white/14 bg-[#EAF0F9] dark:bg-[#10182D] px-3.5 py-2.5 text-xs text-[#17243B] dark:text-[#F5F7FF] outline-none focus:border-[#245FCC] dark:focus:border-[#5B8EFF]"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#475872] dark:text-[#C0CADB]" htmlFor="pphone">
                    {t("auth.phone", "Phone Number")}
                  </label>
                  <input
                    id="pphone"
                    className="w-full rounded-xl border border-[#1E3255]/15 dark:border-white/14 bg-[#EAF0F9] dark:bg-[#10182D] px-3.5 py-2.5 text-xs text-[#17243B] dark:text-[#F5F7FF] outline-none focus:border-[#245FCC] dark:focus:border-[#5B8EFF]"
                    placeholder="+91 98xxxxxx"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#475872] dark:text-[#C0CADB]" htmlFor="pward">
                    {t("auth.ward", "Ward Association")}
                  </label>
                  <select
                    id="pward"
                    className="w-full rounded-xl border border-[#1E3255]/15 dark:border-white/14 bg-[#EAF0F9] dark:bg-[#10182D] px-3.5 py-2.5 text-xs text-[#17243B] dark:text-[#F5F7FF] outline-none focus:border-[#245FCC] dark:focus:border-[#5B8EFF]"
                    value={form.ward}
                    onChange={(e) => setForm({ ...form, ward: e.target.value })}
                  >
                    <option value="">{t("auth.selectWard", "Select your local municipal ward")}</option>
                    {WARDS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-xl bg-gradient-to-r from-[#245FCC] to-[#087FAD] dark:from-[#5B8EFF] dark:to-[#36D9F5] py-2.5 text-xs font-bold text-white dark:text-[#080D1C] shadow-md transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
                >
                  {busy ? t("common.saving", "Saving Changes…") : t("profile.saveBtn", "Save Profile Settings")}
                </button>
              </form>

              <div className="mt-5 rounded-2xl border border-white/5 bg-slate-900/40 p-3.5 text-xs text-slate-400">
                <p>
                  Account Created: <b className="text-slate-200">{fmtDate(user.createdAt)}</b>
                </p>
                {isAdmin && (
                  <Link to="/admin" className="mt-2 inline-flex items-center gap-1.5 font-bold text-cyan-400 hover:underline">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Open Admin Command Center →</span>
                  </Link>
                )}
                {isEngineer && (
                  <Link to="/engineer" className="mt-2 inline-flex items-center gap-1.5 font-bold text-blue-400 hover:underline">
                    <HardHat className="h-4 w-4" />
                    <span>Open Engineer Task Console →</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: My Reported Issues (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="cf-glass rounded-2xl border border-[#1E3255]/15 dark:border-white/14 bg-white/90 dark:bg-[#151F36]/85 p-6 backdrop-blur-xl shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#17243B] dark:text-[#F5F7FF]">{t("profile.myComplaints", "My Reported Issues")}</h2>
                <p className="text-xs text-[#475872] dark:text-[#C0CADB]">{t("profile.subtitle", "Track real-time progress and verification of your submissions")}</p>
              </div>
              <span className="rounded-full bg-[#5B8EFF]/15 px-3 py-1 text-xs font-bold text-[#245FCC] dark:text-[#5B8EFF] border border-[#245FCC]/25 dark:border-[#5B8EFF]/30">
                {myIssues?.length ?? 0} {t("common.results", "Report(s)")}
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {!myIssues && (
                <div className="py-8 text-center text-xs text-[#697B94] dark:text-[#91A0B9]">{t("common.loading", "Loading your reported issues…")}</div>
              )}

              {myIssues?.length === 0 && (
                <div className="rounded-2xl border border-dashed border-[#1E3255]/20 dark:border-white/15 p-8 text-center">
                  <FileText className="h-10 w-10 text-[#697B94] dark:text-[#91A0B9] mx-auto" />
                  <p className="mt-2 text-sm font-semibold text-[#17243B] dark:text-[#F5F7FF]">
                    {t("dashboard.noMyReports", "You haven't reported any civic issues yet.")}
                  </p>
                  <Link
                    to="/report"
                    className="mt-4 inline-flex rounded-xl bg-[#245FCC] dark:bg-[#5B8EFF] px-4 py-2 text-xs font-semibold text-white dark:text-[#080D1C]"
                  >
                    {t("nav.reportIssue", "Report an Issue Now")}
                  </Link>
                </div>
              )}

              {myIssues?.map((issue) => {
                const isExpanded = expandedIssue === issue.id;

                return (
                  <div
                    key={issue.id}
                    className="rounded-2xl border border-[#1E3255]/12 dark:border-white/12 bg-[#EAF0F9]/75 dark:bg-[#10182D]/80 p-4 transition hover:border-[#245FCC]/40 dark:hover:border-[#36D9F5]/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-[#245FCC] dark:text-[#5B8EFF]">#{issue.id}</span>
                          <CategoryChip category={issue.category} small />
                          <PriorityBadge priority={issue.priority} />
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-[#17243B] dark:text-[#F5F7FF]">
                          <Link to={`/issues/${issue.id}`} className="hover:text-[#245FCC] dark:hover:text-[#36D9F5] hover:underline">
                            {issue.title}
                          </Link>
                        </h3>
                        <p className="mt-1 text-xs text-[#475872] dark:text-[#C0CADB] flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-[#087FAD] dark:text-[#36D9F5] shrink-0" />
                          <span>{issue.location} {issue.ward ? `· ${issue.ward}` : ""}</span>
                        </p>
                      </div>

                      <StatusBadge status={issue.status} />
                    </div>

                    {/* Rejection alert */}
                    {issue.status === "REJECTED" && (
                      <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-950/30 p-2.5 text-xs text-rose-300 flex items-start gap-1.5">
                        <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">Reason:</span> {issue.rejectionReason || "Report was not approved by administration."}
                        </div>
                      </div>
                    )}

                    {/* Resolution note */}
                    {issue.status === "RESOLVED" && issue.resolutionNote && (
                      <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-2.5 text-xs text-emerald-300 flex items-start gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">Resolution Notes:</span> {issue.resolutionNote}
                        </div>
                      </div>
                    )}

                    {/* Status history dropdown / timeline */}
                    <div className="mt-3 flex items-center justify-between border-t border-[#1E3255]/12 dark:border-white/10 pt-2.5 text-xs text-[#475872] dark:text-[#C0CADB]">
                      <span className="inline-flex items-center gap-1.5">
                        <span>Reported {timeAgo(issue.createdAt)}</span>
                        <span>·</span>
                        <ThumbsUp className="h-3 w-3 text-[#945900] dark:text-[#FFC46B]" />
                        <span>{issue.upvotes} Upvotes</span>
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setExpandedIssue(isExpanded ? null : issue.id)}
                          className="font-semibold text-[#087FAD] dark:text-[#36D9F5] hover:underline cursor-pointer"
                        >
                          {isExpanded ? "Hide Audit History ▲" : "Audit History ▼"}
                        </button>
                        <Link to={`/issues/${issue.id}`} className="font-semibold text-[#245FCC] dark:text-[#5B8EFF] hover:underline">
                          Full View →
                        </Link>
                      </div>
                    </div>

                    {/* Collapsible History Timeline */}
                    {isExpanded && issue.statusHistory?.length > 0 && (
                      <div className="mt-3 rounded-xl border border-[#1E3255]/12 dark:border-white/10 bg-white dark:bg-[#080D1C]/70 p-3 text-xs space-y-2">
                        <p className="font-bold text-[#17243B] dark:text-[#F5F7FF]">Issue Lifecycle Audit Log:</p>
                        {issue.statusHistory.map((h) => (
                          <div key={h.id} className="flex items-start gap-2 text-xs text-[#475872] dark:text-[#C0CADB]">
                            <span className="font-bold text-[#245FCC] dark:text-[#36D9F5]">•</span>
                            <div>
                              <span>
                                <b className="text-[#17243B] dark:text-[#F5F7FF]">{h.fromStatus ? `${h.fromStatus} → ${h.toStatus}` : h.toStatus}</b> on {fmtDate(h.createdAt)}
                              </span>
                              {h.note && <p className="text-[#697B94] dark:text-[#91A0B9] italic mt-0.5">&quot;{h.note}&quot;</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
