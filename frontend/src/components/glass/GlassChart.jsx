import React from "react";
import GlassCard from "./GlassCard.jsx";

export default function GlassChart({
  title,
  subtitle,
  badge,
  action,
  children,
  className = "",
  height = "h-64 sm:h-72",
}) {
  return (
    <GlassCard
      className={className}
      header={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">{title}</h3>
              {badge && (
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
          </div>

          {action && <div className="shrink-0">{action}</div>}
        </div>
      }
    >
      <div className={`w-full ${height}`}>{children}</div>
    </GlassCard>
  );
}
