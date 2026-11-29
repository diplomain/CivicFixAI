import { useTranslation } from "react-i18next";
import { STATUS_META, PRIORITY_META, CATEGORY_LABELS } from "../utils.js";
import {
  Clock,
  CircleCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  ShieldCheck,
  UserCheck,
  Flame,
  Wrench,
  CircleDot,
  Construction,
  Lightbulb,
  Droplets,
  Waves,
  Trash2,
  Building2,
  TrafficCone,
  Zap,
  Trees,
  MapPin,
} from "lucide-react";

export const CATEGORY_ICONS = {
  ROAD: Construction,
  STREET_LIGHT: Lightbulb,
  WATER: Droplets,
  DRAINAGE: Waves,
  SANITATION: Trash2,
  PUBLIC_PROPERTY: Building2,
  TRAFFIC: TrafficCone,
  ELECTRICITY: Zap,
  PARK: Trees,
  GAS: Flame,
  OTHER: MapPin,
};

export const STATUS_ICONS = {
  PENDING_APPROVAL: Clock,
  OPEN: CircleDot,
  ASSIGNED: UserCheck,
  IN_PROGRESS: Wrench,
  RESOLVED: CircleCheck,
  CLOSED: ShieldCheck,
  REJECTED: XCircle,
  ESCALATED: AlertTriangle,
};

export function StatusBadge({ status, size = "md" }) {
  const { t } = useTranslation();
  const meta = STATUS_META[status] || STATUS_META.OPEN;
  const Icon = STATUS_ICONS[status] || CircleDot;
  const isSm = size === "sm";
  const label = t(`status.${status}`, meta.label);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide backdrop-blur-md shadow-sm transition-all ${meta.cls} ${
        isSm ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs"
      }`}
    >
      <Icon className={isSm ? "h-3 w-3 shrink-0" : "h-3.5 w-3.5 shrink-0"} />
      <span>{label}</span>
    </span>
  );
}

export function PriorityBadge({ priority, size = "md" }) {
  const { t } = useTranslation();
  const meta = PRIORITY_META[priority] || PRIORITY_META.MEDIUM;
  const isSm = size === "sm";
  const label = t(`priority.${priority}`, meta.label);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-bold backdrop-blur-md shadow-sm ${meta.cls} ${
        isSm ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
      }`}
    >
      {priority === "CRITICAL" ? (
        <Flame className={`${isSm ? "h-3 w-3" : "h-3.5 w-3.5"} text-red-400 animate-pulse`} />
      ) : (
        <span className={`h-1.5 w-1.5 rounded-full ${priority === "HIGH" ? "bg-amber-400" : priority === "LOW" ? "bg-slate-400" : "bg-sky-400"}`} />
      )}
      <span>{label}</span>
    </span>
  );
}

export function CategoryChip({ category, small = false }) {
  const { t } = useTranslation();
  const Icon = CATEGORY_ICONS[category] || MapPin;
  const label = t(`category.${category}`, CATEGORY_LABELS[category] || category);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xl border border-[#1E3255]/15 dark:border-white/15 bg-[#EAF0F9] dark:bg-white/10 px-2.5 py-1 font-semibold text-[#17243B] dark:text-[#F5F7FF] backdrop-blur-md ${
        small ? "text-xs" : "text-xs"
      }`}
    >
      <Icon className="h-3.5 w-3.5 text-[#245FCC] dark:text-[#36D9F5] shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function CategoryIcon({ category, className = "h-4 w-4 text-cyan-300 shrink-0" }) {
  const Icon = CATEGORY_ICONS[category] || MapPin;
  return <Icon className={className} />;
}
