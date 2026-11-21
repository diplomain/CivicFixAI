import React from "react";

export default function GlassBadge({
  children,
  variant = "blue", // blue | cyan | violet | emerald | amber | rose | slate
  size = "md", // sm | md
  pulse = false,
  icon,
  className = "",
  ...props
}) {
  const sizeCls = size === "sm" ? "px-2 py-0.5 text-[10px] gap-1" : "px-2.5 py-1 text-xs gap-1.5";

  const variants = {
    blue: "border-blue-500/30 bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/20",
    cyan: "border-cyan-500/30 bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/20",
    violet: "border-violet-500/30 bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/20",
    emerald: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/20",
    amber: "border-amber-500/30 bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/20",
    rose: "border-rose-500/30 bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/20",
    slate: "border-white/10 bg-white/5 text-slate-300",
  }[variant] || "border-white/10 bg-white/5 text-slate-300";

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border backdrop-blur-md select-none ${sizeCls} ${variants} ${className}`}
      {...props}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
