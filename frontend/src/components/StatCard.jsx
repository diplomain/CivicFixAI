import CountUp from "./CountUp.jsx";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatCard({
  label,
  value,
  sub,
  emoji,
  icon: Icon,
  accent = "blue",
  trend,
  trendUp = true,
  onClick,
}) {
  const accents = {
    blue: {
      bar: "from-blue-500 via-sky-400 to-cyan-400",
      glow: "hover:border-blue-400/50 hover:shadow-blue-500/20",
      iconBg: "bg-blue-500/20 text-blue-300 border border-blue-400/30",
      pill: "bg-blue-500/15 text-blue-300 border border-blue-400/30",
    },
    cyan: {
      bar: "from-cyan-400 to-teal-400",
      glow: "hover:border-cyan-400/50 hover:shadow-cyan-500/20",
      iconBg: "bg-cyan-500/20 text-cyan-300 border border-cyan-400/30",
      pill: "bg-cyan-500/15 text-cyan-300 border border-cyan-400/30",
    },
    emerald: {
      bar: "from-emerald-400 to-teal-400",
      glow: "hover:border-emerald-400/50 hover:shadow-emerald-500/20",
      iconBg: "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30",
      pill: "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30",
    },
    amber: {
      bar: "from-amber-400 to-orange-400",
      glow: "hover:border-amber-400/50 hover:shadow-amber-500/20",
      iconBg: "bg-amber-500/20 text-amber-300 border border-amber-400/30",
      pill: "bg-amber-500/15 text-amber-300 border border-amber-400/30",
    },
    rose: {
      bar: "from-rose-500 to-pink-500",
      glow: "hover:border-rose-400/50 hover:shadow-rose-500/20",
      iconBg: "bg-rose-500/20 text-rose-300 border border-rose-400/30",
      pill: "bg-rose-500/15 text-rose-300 border border-rose-400/30",
    },
    violet: {
      bar: "from-purple-500 to-indigo-500",
      glow: "hover:border-purple-400/50 hover:shadow-purple-500/20",
      iconBg: "bg-purple-500/20 text-purple-300 border border-purple-400/30",
      pill: "bg-purple-500/15 text-purple-300 border border-purple-400/30",
    },
    slate: {
      bar: "from-slate-400 to-slate-600",
      glow: "hover:border-slate-400/50 hover:shadow-slate-500/20",
      iconBg: "bg-white/10 text-slate-300 border border-white/15",
      pill: "bg-white/10 text-slate-300 border border-white/15",
    },
  };

  const style = accents[accent] || accents.blue;

  return (
    <div
      onClick={onClick}
      className={`cf-glass group relative overflow-hidden rounded-3xl p-5 sm:p-6 border border-white/10 bg-[#10182A]/75 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl backdrop-blur-2xl ${
        style.glow
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.bar}`} />

      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-xs font-bold uppercase tracking-wider text-slate-300">
          {label}
        </p>
        {Icon ? (
          <div className={`flex h-10 w-10 items-center justify-center rounded-2xl shadow-inner backdrop-blur-md ${style.iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        ) : (
          <span className="shrink-0 text-xl">{emoji}</span>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="text-3xl sm:text-4xl font-black tracking-tight text-white drop-shadow-sm">
          <CountUp value={value} />
        </p>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold border backdrop-blur-md ${
              trendUp
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                : "bg-rose-500/15 text-rose-300 border-rose-400/30"
            }`}
          >
            {trendUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {trend}
          </span>
        )}
      </div>

      {sub && (
        <p className="mt-2 text-xs text-slate-300 line-clamp-1">
          {sub}
        </p>
      )}
    </div>
  );
}
