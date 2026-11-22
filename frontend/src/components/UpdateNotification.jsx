import { usePWA } from "../context/PWAContext.jsx";
import { RefreshCw, Sparkles } from "lucide-react";

export default function UpdateNotification() {
  const { hasUpdate, applyUpdate } = usePWA();

  if (!hasUpdate) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-bounce">
      <div className="flex items-center gap-2.5 rounded-full border border-cyan-400/40 bg-[#0C162B]/95 px-4 py-2 text-xs font-bold text-white shadow-2xl backdrop-blur-xl ring-2 ring-cyan-500/20">
        <Sparkles className="h-4 w-4 text-cyan-400" />
        <span>New version of CivicFix is ready!</span>
        <button
          onClick={applyUpdate}
          className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-1 text-xs font-extrabold text-white shadow-md hover:scale-105 active:scale-95 transition cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Update Now</span>
        </button>
      </div>
    </div>
  );
}
