import React, { forwardRef } from "react";
import { AlertCircle } from "lucide-react";

const GlassInput = forwardRef(function GlassInput(
  {
    label,
    error,
    helperText,
    icon,
    rightElement,
    className = "",
    type = "text",
    required = false,
    id,
    ...props
  },
  ref
) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-300"
        >
          <span>
            {label} {required && <span className="text-cyan-400">*</span>}
          </span>
        </label>
      )}

      <div className="relative flex items-center">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 text-slate-400 flex items-center justify-center">
            {icon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          type={type}
          className={`w-full rounded-xl sm:rounded-2xl border bg-white/5 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder-slate-500 backdrop-blur-xl outline-none transition-all duration-200 focus:bg-white/[0.08] focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/25 ${
            icon ? "pl-10" : "pl-3.5"
          } ${rightElement ? "pr-11" : "pr-3.5"} ${
            error
              ? "border-rose-500/60 ring-1 ring-rose-500/30 text-rose-200"
              : "border-white/10 hover:border-white/20"
          } ${className}`}
          {...props}
        />

        {rightElement && (
          <div className="absolute right-3 flex items-center">{rightElement}</div>
        )}
      </div>

      {error ? (
        <p className="mt-1.5 text-[11px] font-medium text-rose-400 flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="mt-1 text-[11px] text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
});

export default GlassInput;
