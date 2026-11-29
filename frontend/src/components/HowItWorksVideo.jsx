import { useState } from "react";
import { Link } from "react-router-dom";
import { Film, MapPin, Play, Sparkles, Volume2, VolumeX } from "lucide-react";

/**
 * Interactive Bengaluru 3D Smart City walkthrough player placed in Home.jsx (#how-it-works).
 * Uses `/video.mp4` when present in `frontend/public/video.mp4`, with a sleek interactive fallback.
 */
export default function HowItWorksVideo() {
  const [videoError, setVideoError] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);

  return (
    <div className="mb-12 overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#0D1633]/90 via-[#090E23]/95 to-[#131130]/90 p-5 sm:p-7 shadow-[0_25px_70px_-18px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
      <div className="grid items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/12 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#00E5FF]">
            <Film className="h-3.5 w-3.5" />
            Bengaluru 3D Walkthrough
          </div>
          <h3 className="text-2xl font-black tracking-tight text-[#F7FAFF] sm:text-3xl">
            See CivicFix AI in Action Across Bengaluru
          </h3>
          <p className="text-sm leading-relaxed text-[#B8C5DC]">
            Explore how citizen reports flow from instant mobile geotagging into BBMP ward triage,
            field-engineer dispatch, and transparent Citizen verification across our 3D digital city grid.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/map"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#388BFF] via-[#00E5FF] to-[#36F0D0] px-4 py-2.5 text-xs font-bold text-[#070B1B] shadow-[0_0_24px_rgba(0,229,255,0.35)] hover:brightness-110 transition"
            >
              <MapPin className="h-4 w-4" />
              Launch 3D City Map
            </Link>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/8 px-4 py-2.5 text-xs font-semibold text-[#F7FAFF] hover:border-[#00E5FF]/45 hover:bg-white/12 transition"
            >
              <Sparkles className="h-4 w-4 text-[#FFC857]" />
              Report an Issue
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/16 bg-[#070B1B] shadow-2xl">
            {!videoError ? (
              <>
                <video
                  src="\frontend\public\video1.mp4"
                  poster="/img/city-street.jpg"
                  controls
                  muted={muted}
                  playsInline
                  preload="metadata"
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onError={() => setVideoError(true)}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#070B1B]/75 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-semibold text-[#F7FAFF]">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        playing ? "bg-[#00D69A] animate-pulse" : "bg-[#00E5FF]"
                      }`}
                    />
                    Bengaluru Smart City Showcase
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? "Unmute walkthrough video" : "Mute walkthrough video"}
                  className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#070B1B]/75 backdrop-blur-md border border-white/15 text-[#F7FAFF] hover:border-[#00E5FF]/50 transition"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </>
            ) : (
              <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-6 text-center">
                <img
                  src="/img/city-street.jpg"
                  alt="Bengaluru smart city preview"
                  className="absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B1B] via-[#070B1B]/75 to-[#101831]/65" />
                <div className="relative z-10 max-w-md space-y-3">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#388BFF] to-[#00E5FF] text-[#070B1B] shadow-[0_0_24px_rgba(0,229,255,0.45)]">
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </span>
                  <h4 className="text-base font-bold text-[#F7FAFF]">
                    Interactive Bengaluru 3D Walkthrough
                  </h4>
                  <p className="text-xs leading-relaxed text-[#B8C5DC]">
                    Video asset <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#00E5FF]">/video.mp4</code> is not uploaded yet.
                    Place your walkthrough clip at{" "}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#36F0D0]">frontend/public/video.mp4</code>{" "}
                    or explore the live 3D city twin directly.
                  </p>
                  <Link
                    to="/map"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#388BFF] to-[#9367FF] px-4 py-2 text-xs font-bold text-[#F7FAFF] shadow-lg hover:brightness-110 transition"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Open Live 3D Map
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
