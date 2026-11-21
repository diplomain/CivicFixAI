import React from "react";
import CountUp from "../CountUp.jsx";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function GlassStatCard({
  title,
  value,
  subtext,
  icon,
  trend, // { value: "+12%", positive: true }
  decimals = 0,
  accent = "cyan", // blue | cyan | violet | emerald | amber | rose
  className = "",
}) {
  const accentColors = {
    blue: "text-blue-400 bg-blue-500/15 border-blue-500/30",
    cyan: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
    violet: "text-violet-400 bg-violet-500/15 border-violet-500/30",
    emerald: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
    amber: "text-amber-400 bg-amber-500/15 border-amber-500/30",
    rose: "text-rose-400 bg-rose-500/15 border-rose-500/30",
  }[accent] || "text-cyan-400 bg-cyan-500/15 border-cyan-500/30";

  const numValue = typeof value === "number" ? value : parseFloat(value);
  const isNumeric = !isNaN(numValue) && typeof value !== "string";

  return (
    <div
      className={`relative isolate rounded-2xl sm:rounded-3xl border border-white/10 bg-[#10172A]/75 p-5 backdrop-blur-2xl shadow-xl transition-all duration-300 hover:translate-y-[-2px] hover:border-cyan-400/30 hover:shadow-cyan-500/10 hover:shadow-2xl flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-semibold text-slate-400 tracking-wide uppercase">
            {title}
          </span>
          <div className="mt-2 text-2xl sm:text-3xl font-black text-white tracking-tight flex items-baseline gap-1">
            {isNumeric ? <CountUp end={numValue} decimals={decimals} /> : value}
          </div>
        </div>

        {icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border shadow-inner ${accentColors}`}
          >
            {icon}
          </div>
        )}
      </div>

      {(subtext || trend) && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-3 text-[11px]">
          {trend && (
            <span
              className={`inline-flex items-center gap-0.5 font-bold ${
                trend.positive ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {trend.positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              <span>{trend.value}</span>
            </span>
          )}
          {subtext && <span className="text-slate-400 truncate">{subtext}</span>}
        </div>
      )}
    </div>
  );
}
