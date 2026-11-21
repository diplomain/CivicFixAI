import { Link } from "react-router-dom";
import { Compass, Home, MapPin, ArrowLeft } from "lucide-react";
import GlassIcon from "../components/GlassIcon.jsx";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="cf-glass w-full rounded-3xl p-10 text-center shadow-2xl border border-white/20">
        <div className="mx-auto flex justify-center mb-4">
          <GlassIcon icon={Compass} size="lg" variant="cyan" glow />
        </div>
        <h1 className="text-6xl font-black text-white tracking-tight">404</h1>
        <h2 className="mt-3 text-xl font-bold text-white">Destination Not Found</h2>
        <p className="mt-2 text-sm text-slate-300">
          This municipal portal page does not exist or has been archived.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="cf-button inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Home</span>
          </Link>
          <Link to="/issues" className="cf-button-secondary inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-cyan-400" />
            <span>Browse Issues</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
