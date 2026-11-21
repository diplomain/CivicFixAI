import React from "react";
import { Link } from "react-router-dom";

export default function GlassButton({
  children,
  to,
  href,
  variant = "primary", // primary | secondary | danger | ghost | cyan | violet
  size = "md", // sm | md | lg
  icon,
  className = "",
  disabled = false,
  loading = false,
  onClick,
  type = "button",
  ...props
}) {
  const sizeCls = {
    sm: "px-3 py-1.5 text-xs rounded-xl gap-1.5",
    md: "px-4 py-2.5 text-xs sm:text-sm rounded-xl sm:rounded-2xl gap-2",
    lg: "px-6 py-3.5 text-sm sm:text-base rounded-2xl gap-2.5",
  }[size] || "px-4 py-2.5 text-sm rounded-xl gap-2";

  const variantCls = {
    primary:
      "bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 text-white font-bold border border-white/20 shadow-lg shadow-blue-600/30 hover:shadow-cyan-500/40 hover:from-blue-500 hover:to-cyan-400 hover:border-cyan-300/40",
    secondary:
      "bg-white/5 hover:bg-white/10 text-slate-200 font-semibold border border-white/15 hover:border-cyan-400/50 hover:text-white backdrop-blur-xl",
    cyan:
      "bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-bold border border-cyan-300/40 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-400/40",
    violet:
      "bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold border border-violet-400/30 shadow-lg shadow-purple-600/30 hover:shadow-violet-500/40",
    danger:
      "bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 font-semibold border border-rose-500/30 hover:border-rose-500/60 shadow-md shadow-rose-950/40",
    ghost:
      "bg-transparent hover:bg-white/5 text-slate-300 hover:text-white border border-transparent hover:border-white/10",
  }[variant] || "bg-white/10 text-white border border-white/15";

  const baseCls = `inline-flex items-center justify-center font-medium transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none ${sizeCls} ${variantCls} ${className}`;

  const content = (
    <>
      {loading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {icon && !loading && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={baseCls} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={baseCls} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} className={baseCls} {...props}>
      {content}
    </button>
  );
}
