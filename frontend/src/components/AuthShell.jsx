/**
 * Premium Liquid Glass Authentication Shell.
 * Displays ONLY the authentication card centered on the screen.
 * Zero hero banners, zero marketing bullets, zero statistics, zero promotional sections.
 */
import Logo from "./Logo.jsx";
import LanguageSelector from "./LanguageSelector.jsx";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="relative isolate min-h-screen flex items-center justify-center py-12 px-4 bg-[#070D1C] overflow-hidden">
      {/* Language Selector on Auth Pages */}
      <div className="absolute top-5 right-5 z-20">
        <LanguageSelector variant="auth" />
      </div>
      {/* Layered radial glow background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/25 via-[#070D1C] to-[#070D1C]"
      />

      {/* Ambient floating orbs for Liquid Glass theme */}
      <div className="cf-orb cf-orb-blue -top-20 -left-20 h-96 w-96 opacity-25" />
      <div className="cf-orb cf-orb-cyan top-1/2 -right-20 h-96 w-96 opacity-20" />
      <div className="cf-orb cf-orb-purple -bottom-20 left-1/3 h-96 w-96 opacity-25" />

      {/* Centered Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-md mx-auto">
        <div className="rounded-3xl border border-white/20 bg-[#0C162B]/85 p-7 sm:p-9 shadow-[0_20px_70px_rgba(0,0,0,0.65)] backdrop-blur-3xl ring-1 ring-cyan-500/20">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="relative mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600/30 to-cyan-500/30 border border-white/20 p-2 shadow-lg shadow-cyan-500/20">
              <Logo className="h-full w-full drop-shadow-[0_2px_12px_rgba(34,211,238,0.5)]" />
            </div>
            <h1 className="text-2xl font-black text-white sm:text-3xl tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1 text-xs sm:text-sm text-slate-300 font-medium">{subtitle}</p>}
          </div>

          {children}
          {footer}
        </div>
      </div>
    </div>
  );
}
