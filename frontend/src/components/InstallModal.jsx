import { useState } from "react";
import { usePWA } from "../context/PWAContext.jsx";
import {
  X,
  Smartphone,
  Download,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Camera,
  MapPin,
  ExternalLink,
} from "lucide-react";

export default function InstallModal() {
  const { showInstructions, closeInstructions, installApp, isInstallable, isInstalled } = usePWA();
  const [activeTab, setActiveTab] = useState("android"); // 'android' | 'ios'

  if (!showInstructions) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl border border-white/20 bg-[#0B152A] p-6 shadow-2xl backdrop-blur-2xl ring-1 ring-cyan-500/30 overflow-hidden">
        {/* Top Glow Accent */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={closeInstructions}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-white/5 border border-white/10 transition"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 via-sky-500 to-cyan-400 p-0.5 shadow-lg shadow-cyan-500/30">
            <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[#070D1C]">
              <img src="/icons/icon-192.png" alt="CivicFix" className="h-8 w-8 rounded-lg" />
            </div>
          </div>
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-1.5">
              <span>Install CivicFix App</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 bg-cyan-500/20 px-1.5 py-0.5 rounded border border-cyan-400/30">
                PWA
              </span>
            </h2>
            <p className="text-xs text-slate-400">Optimized for Android & OPPO F11 Pro</p>
          </div>
        </div>

        {/* Device Switcher */}
        <div className="flex gap-1.5 rounded-2xl bg-white/5 p-1 border border-white/10 mb-4">
          <button
            type="button"
            onClick={() => setActiveTab("android")}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition ${
              activeTab === "android"
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Android / Chrome
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ios")}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition ${
              activeTab === "ios"
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            iOS / Safari
          </button>
        </div>

        {/* Step-by-step Instructions */}
        {activeTab === "android" ? (
          <div className="space-y-3 text-xs text-slate-300 mb-5">
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-400/30">
                1
              </span>
              <p>
                Tap the <strong>Chrome menu button</strong> (<strong>⋮</strong> three dots in top-right corner).
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-400/30">
                2
              </span>
              <p>
                Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-400/30">
                3
              </span>
              <p>
                Tap <strong>"Install"</strong> to launch CivicFix in full-screen standalone mode without the browser bar!
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-xs text-slate-300 mb-5">
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-400/30">
                1
              </span>
              <p>
                Tap the Safari <strong>Share button</strong> (<strong>⎋</strong> square with arrow pointing up at bottom bar).
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-400/30">
                2
              </span>
              <p>
                Scroll down and tap <strong>"Add to Home Screen"</strong>.
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs border border-cyan-400/30">
                3
              </span>
              <p>
                Tap <strong>"Add"</strong> in the top-right corner to place CivicFix on your home screen.
              </p>
            </div>
          </div>
        )}

        {/* Benefits Grid */}
        <div className="grid grid-cols-2 gap-2 text-[11px] mb-5">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/5 bg-white/5 p-2 text-slate-300">
            <Zap className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
            <span>Instant Launch</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-white/5 bg-white/5 p-2 text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>Offline Safety</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-white/5 bg-white/5 p-2 text-slate-300">
            <Camera className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>Fast Camera Proof</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-white/5 bg-white/5 p-2 text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-blue-400 shrink-0" />
            <span>GPS Ward Triage</span>
          </div>
        </div>

        {/* Action Button */}
        {isInstallable ? (
          <button
            type="button"
            onClick={installApp}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/30 transition hover:scale-[1.02] active:scale-95"
          >
            <Download className="h-4 w-4" />
            <span>Trigger Automatic Install</span>
          </button>
        ) : isInstalled ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 py-3 text-xs font-bold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>CivicFix is already installed as a Standalone App</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={closeInstructions}
            className="w-full rounded-2xl bg-white/10 hover:bg-white/15 py-3 text-xs font-bold text-white border border-white/10 transition"
          >
            Got It
          </button>
        )}
      </div>
    </div>
  );
}
