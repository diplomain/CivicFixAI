import React from "react";

export default function GlassIcon({
  icon: Icon,
  size = "md",
  variant = "cyan",
  className = "",
  glow = false,
  ...props
}) {
  if (!Icon) return null;

  const sizeCls = {
    xs: "h-6 w-6 rounded-lg text-xs",
    sm: "h-8 w-8 rounded-xl text-sm",
    md: "h-10 w-10 rounded-2xl text-base",
    lg: "h-12 w-12 rounded-2xl text-lg",
  }[size] || "h-10 w-10 rounded-2xl text-base";

  const iconSizes = {
    xs: "h-3.5 w-3.5",
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  }[size] || "h-5 w-5";

  const variantCls = {
    cyan: "bg-cyan-500/15 border-cyan-400/30 text-cyan-300 shadow-cyan-500/10",
    blue: "bg-blue-500/15 border-blue-400/30 text-blue-300 shadow-blue-500/10",
    violet: "bg-violet-500/15 border-violet-400/30 text-violet-300 shadow-violet-500/10",
    emerald: "bg-emerald-500/15 border-emerald-400/30 text-emerald-300 shadow-emerald-500/10",
    amber: "bg-amber-500/15 border-amber-400/30 text-amber-300 shadow-amber-500/10",
    rose: "bg-rose-500/15 border-rose-400/30 text-rose-300 shadow-rose-500/10",
    neutral: "bg-white/10 border-white/20 text-slate-200 shadow-white/5",
  }[variant] || "bg-white/10 border-white/20 text-slate-200";

  return (
    <div
      className={`inline-flex items-center justify-center border backdrop-blur-md transition-all duration-300 shadow-sm ${sizeCls} ${variantCls} ${
        glow ? "ring-1 ring-cyan-400/40 shadow-[0_0_15px_rgba(34,211,238,0.25)]" : ""
      } ${className}`}
      {...props}
    >
      <Icon className={`${iconSizes} stroke-[1.8]`} />
    </div>
  );
}
