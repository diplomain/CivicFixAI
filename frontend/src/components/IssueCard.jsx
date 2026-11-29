import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { StatusBadge, PriorityBadge, CategoryChip } from "./Badges.jsx";
import { timeAgo, fmtDate, issuePhoto, calculateAIScore, DEPARTMENT_MAPPING } from "../utils.js";
import {
  MapPin,
  Calendar,
  ThumbsUp,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Navigation,
  Building,
  CheckCircle2,
  Clock,
  AlertCircle,
  Camera,
} from "lucide-react";

export default function IssueCard({ issue, onQuickView }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const thumb = issuePhoto(issue);
  const aiScore = issue.aiScore || calculateAIScore(issue);
  const dept = issue.aiDepartment || DEPARTMENT_MAPPING[issue.category] || "Public Works Department";

  return (
    <div className="cf-glass cf-aurora-hover group flex flex-col overflow-hidden rounded-2xl border border-[#1E3255]/15 dark:border-white/14 bg-white/90 dark:bg-[#151F36]/85 shadow-lg backdrop-blur-xl">
      {/* Card Header Media */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-900/80">
        <img
          src={thumb}
          alt={issue.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => (e.currentTarget.src = "/img/hero.jpg")}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/90 via-transparent to-transparent" />

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
          <CategoryChip category={issue.category} />
          <span className="inline-flex items-center gap-1 rounded-xl bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md border border-white/10">
            #{issue.id}
          </span>
        </div>

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <PriorityBadge priority={issue.priority} />
          {issue.images?.length > 1 && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md border border-white/10">
              <Camera className="h-3 w-3 text-cyan-300" />
              <span>{issue.images.length}</span>
            </span>
          )}
        </div>

        {/* AI Confidence / Urgency Score Pill */}
        <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5">
          <div className="inline-flex items-center gap-1 rounded-full bg-blue-600/90 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-md backdrop-blur-md border border-blue-400/30">
            <Sparkles className="h-3 w-3 text-cyan-300" />
            AI Score {aiScore}%
          </div>
          {issue.isOverdue && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-md backdrop-blur-md border border-rose-400/30">
              <Clock className="h-2.5 w-2.5" /> Overdue
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/issues/${issue.id}`} className="flex-1">
            <h3 className="line-clamp-2 font-semibold text-[#17243B] dark:text-[#F5F7FF] transition-colors group-hover:text-[#245FCC] dark:group-hover:text-[#36D9F5] text-base leading-snug">
              {issue.title}
            </h3>
          </Link>
        </div>

        <p className="mt-1.5 line-clamp-2 text-xs text-[#475872] dark:text-[#C0CADB] leading-relaxed">
          {issue.description}
        </p>

        {/* Department Banner */}
        <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-[#1E3255]/12 dark:border-white/10 bg-[#EAF0F9] dark:bg-[#10182D] px-2.5 py-1.5 text-xs font-medium text-[#087FAD] dark:text-[#36D9F5]">
          <Building className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{dept}</span>
        </div>

        {/* Location & Date */}
        <div className="mt-3 space-y-1 text-xs text-[#475872] dark:text-[#C0CADB]">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#245FCC] dark:text-[#5B8EFF]" />
            <span className="truncate">{issue.location} {issue.ward ? `(${issue.ward})` : ""}</span>
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <span className="flex items-center gap-1.5 text-xs text-[#697B94] dark:text-[#91A0B9]">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              {fmtDate(issue.createdAt)} ({timeAgo(issue.createdAt)})
            </span>
            <div className="flex items-center gap-3 font-semibold text-xs text-[#475872] dark:text-[#C0CADB]">
              <span className="inline-flex items-center gap-1">
                <ThumbsUp className="h-3.5 w-3.5 text-[#245FCC] dark:text-[#5B8EFF]" /> {issue.upvotes || 0}
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="h-3.5 w-3.5 text-[#704CC0] dark:text-[#A58BFF]" /> {issue._count?.comments ?? 0}
              </span>
            </div>
          </div>
        </div>

        {/* Status & Footer Actions */}
        <div className="mt-4 pt-3.5 border-t border-[#1E3255]/12 dark:border-white/10 flex items-center justify-between gap-2">
          <StatusBadge status={issue.status} />

          <div className="flex items-center gap-2">
            <Link
              to={`/issues/${issue.id}`}
              className="inline-flex items-center gap-1 rounded-xl bg-[#EAF0F9] dark:bg-white/8 border border-[#1E3255]/15 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-[#17243B] dark:text-[#F5F7FF] transition hover:border-[#245FCC] dark:hover:border-[#36D9F5]"
            >
              {t("common.details", "Details")} <ExternalLink className="h-3 w-3 text-[#245FCC] dark:text-[#36D9F5]" />
            </Link>
            <Link
              to={`/track?id=${issue.id}`}
              className="inline-flex items-center gap-1 rounded-xl bg-[#245FCC] dark:bg-[#5B8EFF] px-3 py-1.5 text-xs font-semibold text-white dark:text-[#080D1C] transition hover:brightness-110"
            >
              <Navigation className="h-3 w-3" /> {t("nav.track", "Track")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
