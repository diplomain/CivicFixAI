import { useTranslation } from "react-i18next";
import { CATEGORY_LABELS, STATUS_META, WARDS, DEPARTMENT_MAPPING } from "../utils.js";
import { Filter, RotateCcw, Calendar, Search, Building2, MapPin, AlertCircle } from "lucide-react";

const DEFAULT_FEED_STATUSES = ["OPEN", "ASSIGNED", "IN_PROGRESS", "RESOLVED"];

export default function FilterBar({
  filters,
  onChange,
  onReset,
  showDate = true,
  allowedStatuses = DEFAULT_FEED_STATUSES,
  showSearch = true,
}) {
  const { t } = useTranslation();
  const set = (key, value) => onChange({ ...filters, [key]: value || "", page: 1 });

  const selectCls =
    "w-full rounded-xl border border-[#1E3255]/15 dark:border-white/15 bg-[#EAF0F9] dark:bg-[#10182D] px-3 py-2 text-xs font-medium text-[#17243B] dark:text-[#F5F7FF] outline-none transition focus:border-[#245FCC] dark:focus:border-[#5B8EFF] cursor-pointer";

  const statusOptions = Object.entries(STATUS_META).filter(
    ([k]) => !allowedStatuses || allowedStatuses.includes(k)
  );

  const departments = Array.from(new Set(Object.values(DEPARTMENT_MAPPING)));

  const hasActiveFilters =
    Boolean(filters.category || filters.status || filters.priority || filters.ward || filters.q || filters.from || filters.to || filters.department);

  return (
    <div className="cf-glass rounded-2xl border border-[#1E3255]/15 dark:border-white/14 bg-white/90 dark:bg-[#151F36]/85 p-4 shadow-lg backdrop-blur-xl mb-6">
      <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {/* Search */}
        {showSearch && (
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-cyan-400" />
            <input
              type="text"
              placeholder={t("common.search", "Search keyword...")}
              className={`${selectCls} pl-8.5`}
              value={filters.q || ""}
              onChange={(e) => set("q", e.target.value)}
            />
          </div>
        )}

        {/* Category */}
        <select
          aria-label={t("issue.category", "Filter by category")}
          className={selectCls}
          value={filters.category || ""}
          onChange={(e) => set("category", e.target.value)}
        >
          <option value="">{t("explore.allCategories", "All Categories")}</option>
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {t(`category.${k}`, v)}
            </option>
          ))}
        </select>

        {/* Status */}
        <select
          aria-label={t("issue.status", "Filter by status")}
          className={selectCls}
          value={filters.status || ""}
          onChange={(e) => set("status", e.target.value)}
        >
          <option value="">{t("explore.allStatuses", "All Statuses")}</option>
          {statusOptions.map(([k, v]) => (
            <option key={k} value={k}>
              {t(`status.${k}`, v.label)}
            </option>
          ))}
        </select>

        {/* Priority */}
        <select
          aria-label={t("issue.priority", "Filter by priority")}
          className={selectCls}
          value={filters.priority || ""}
          onChange={(e) => set("priority", e.target.value)}
        >
          <option value="">{t("explore.allPriorities", "All Priorities")}</option>
          <option value="CRITICAL">{t("priority.CRITICAL", "Critical Priority")}</option>
          <option value="HIGH">{t("priority.HIGH", "High Priority")}</option>
          <option value="MEDIUM">{t("priority.MEDIUM", "Medium Priority")}</option>
          <option value="LOW">{t("priority.LOW", "Low Priority")}</option>
        </select>

        {/* Ward */}
        <select
          aria-label={t("issue.ward", "Filter by ward")}
          className={selectCls}
          value={filters.ward || ""}
          onChange={(e) => set("ward", e.target.value)}
        >
          <option value="">{t("explore.allWards", "All Wards")}</option>
          {WARDS.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>

        {/* Department */}
        <select
          aria-label={t("issue.department", "Filter by department")}
          className={selectCls}
          value={filters.department || ""}
          onChange={(e) => set("department", e.target.value)}
        >
          <option value="">{t("explore.allDepartments", "All Departments")}</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Date Pickers + Reset bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#1E3255]/15 dark:border-white/10 pt-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {showDate && (
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-xs font-semibold text-[#475872] dark:text-[#C0CADB]">
                <Calendar className="h-3.5 w-3.5 text-[#245FCC] dark:text-[#36D9F5]" /> {t("common.date", "Date")}:
              </span>
              <input
                type="date"
                className="h-8 rounded-xl border border-[#1E3255]/15 dark:border-white/15 bg-[#EAF0F9] dark:bg-[#10182D] px-2 text-xs text-[#17243B] dark:text-[#F5F7FF] outline-none focus:border-[#245FCC] dark:focus:border-[#5B8EFF]"
                value={filters.from || ""}
                onChange={(e) => set("from", e.target.value)}
              />
              <span className="text-[#697B94] dark:text-[#91A0B9]">{t("common.to", "to")}</span>
              <input
                type="date"
                className="h-8 rounded-xl border border-[#1E3255]/15 dark:border-white/15 bg-[#EAF0F9] dark:bg-[#10182D] px-2 text-xs text-[#17243B] dark:text-[#F5F7FF] outline-none focus:border-[#245FCC] dark:focus:border-[#5B8EFF]"
                value={filters.to || ""}
                onChange={(e) => set("to", e.target.value)}
              />
            </div>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C12F48]/30 dark:border-[#FF7185]/35 bg-[#FF7185]/12 px-3 py-1.5 text-xs font-semibold text-[#C12F48] dark:text-[#FF7185] transition hover:bg-[#FF7185]/20 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> {t("explore.resetFilters", "Reset Filters")}
          </button>
        )}
      </div>
    </div>
  );
}
