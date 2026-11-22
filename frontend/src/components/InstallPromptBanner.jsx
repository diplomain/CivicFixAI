import { useEffect, useState } from "react";
import { usePWA } from "../context/PWAContext.jsx";
import { Download, X, Smartphone, Sparkles } from "lucide-react";

export default function InstallPromptBanner() {
  const { isInstallable, isInstalled, isDismissed, installApp, dismissPrompt, openInstructions } = usePWA();
  const [visible, setVisible] = useState(false);

  // Show banner only after brief delay to avoid flash of popup on landing
  useEffect(() => {
    if (!isInstalled && !isDismissed) {
      const timer = setTimeout(() => {
        setVisible(true);
      }, 3500);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [isInstalled, isDismissed]);

  if (!visible || isInstalled || isDismissed) {
    return null;
  }

  const handleAction = () => {
    if (isInstallable) {
      installApp();
    } else {
      openInstructions();
    }
  };

  return (
    <div
      role="region"
      aria-label="Install CivicFix Application"
      className="fixed bottom-3 inset-x-3 sm:bottom-6 sm:inset-x-auto sm:right-6 sm:max-w-[400px] z-40 animate-slide-up"
      style={{ paddingBottom: "max(env(safe-area-inset-bottom), 0px)" }}
    >
      <div className="relative flex items-center justify-between gap-3 rounded-2xl border border-cyan-400/30 bg-[#0C162B]/95 p-3.5 shadow-[0_15px_40px_rgba(0,0,0,0.6)] backdrop-blur-2xl ring-1 ring-white/10">
        {/* App Icon */}
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 via-sky-500 to-cyan-400 p-0.5 shadow-md shadow-cyan-500/30">
          <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#070D1C]">
            <img src="/icons/icon-192.png" alt="CivicFix" className="h-7 w-7 rounded-md" />
          </div>
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h4 className="text-xs font-bold text-white truncate">Install CivicFix App</h4>
            <span className="shrink-0 flex items-center gap-0.5 rounded bg-cyan-500/20 px-1.5 py-0.2 text-[9px] font-bold text-cyan-300 border border-cyan-400/30">
              <Sparkles className="h-2 w-2" /> Native
            </span>
          </div>
          <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">
            Fast access, standalone mode & offline safety
          </p>
        </div>

        {/* Install & Dismiss */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleAction}
            className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-1.5 text-xs font-bold text-white shadow-md shadow-blue-500/30 transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Install</span>
          </button>
          <button
            type="button"
            onClick={dismissPrompt}
            className="rounded-xl p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            title="Dismiss installation banner"
            aria-label="Dismiss banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
