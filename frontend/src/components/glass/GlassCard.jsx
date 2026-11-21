import React from "react";

export default function GlassCard({
  children,
  className = "",
  hover = true,
  glow = false,
  gradientBorder = false,
  header,
  footer,
  title,
  subtitle,
  action,
  ...props
}) {
  return (
    <div
      className={`relative isolate rounded-2xl sm:rounded-3xl border border-white/10 bg-[#10172A]/75 p-5 sm:p-7 backdrop-blur-2xl shadow-xl transition-all duration-300 ${
        hover ? "hover:translate-y-[-3px] hover:border-cyan-400/40 hover:shadow-cyan-500/10 hover:shadow-2xl" : ""
      } ${
        glow ? "ring-1 ring-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.15)]" : ""
      } ${
        gradientBorder ? "before:absolute before:inset-0 before:-z-10 before:rounded-3xl before:p-[1px] before:bg-gradient-to-br before:from-cyan-400/40 before:via-blue-500/20 before:to-violet-500/40" : ""
      } ${className}`}
      {...props}
    >
      {(title || subtitle || action || header) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
          {header ? (
            header
          ) : (
            <div>
              {title && <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
          )}
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      {children}

      {footer && <div className="mt-5 border-t border-white/5 pt-4">{footer}</div>}
    </div>
  );
}
