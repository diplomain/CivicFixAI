import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Logo from "./Logo.jsx";
import { Heart } from "lucide-react";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="relative mt-16 border-t border-white/10 bg-[#070b18]/90 backdrop-blur-2xl text-slate-300">
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-blue-600 via-cyan-400 to-purple-600 opacity-60" />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4 pb-8 border-b border-white/10">
          {/* Brand Info */}
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2">
              <Logo className="h-7 w-7 drop-shadow-[0_2px_8px_rgba(34,211,238,0.4)]" />
              <span className="text-base font-extrabold tracking-tight text-white">
                Civic<span className="cf-gradient-text">Fix</span> <span className="text-xs uppercase text-cyan-400 font-bold">AI</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t("footer.tagline", "Enterprise Smart City Civic Works Management platform powering transparency, AI-triage, and rapid public works resolution.")}
            </p>
          </div>

          {/* Civic Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {t("footer.services", "Civic Services")}
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/report" className="hover:text-cyan-400 transition">
                  {t("footer.reportGrievance", "Report Civic Grievance")}
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-cyan-400 transition">
                  {t("footer.interactiveMap", "Interactive City Map")}
                </Link>
              </li>
              <li>
                <Link to="/issues" className="hover:text-cyan-400 transition">
                  {t("footer.liveFeed", "Live Public Grievances")}
                </Link>
              </li>
              <li>
                <Link to="/escalations" className="hover:text-rose-400 transition">
                  {t("footer.escalations", "SLA Escalation Radar")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Departments */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {t("footer.governance", "Governance")}
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/departments" className="hover:text-cyan-400 transition">
                  {t("footer.departments", "Municipal Departments & SLAs")}
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="hover:text-cyan-400 transition">
                  {t("footer.analytics", "Resolution Metrics & Charts")}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-cyan-400 transition">
                  {t("footer.about", "About CivicFix AI")}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-cyan-400 transition">
                  {t("footer.contact", "Contact & 24/7 Helplines")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Helplines summary */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {t("footer.emergency", "Emergency Hotlines")}
            </h4>
            <div className="space-y-1.5 text-xs text-slate-400">
              <p>BBMP Central: <span className="font-mono font-bold text-white">080-22660000</span></p>
              <p>Water (BWSSB): <span className="font-mono font-bold text-white">1916</span></p>
              <p>Power (BESCOM): <span className="font-mono font-bold text-white">1912</span></p>
              <p>Traffic Police: <span className="font-mono font-bold text-white">103</span></p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© 2026 CivicFix AI – Civic Works Management. {t("footer.rights", "All municipal rights reserved.")}</p>
          <p className="flex items-center gap-1">
            {t("footer.builtFor", "Built for Smart City Public Works · Made with")} <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />
          </p>
        </div>
      </div>
    </footer>
  );
}
