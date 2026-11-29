import { useState } from "react";
import { MapPin, Volume2, VolumeX } from "lucide-react";

const VIDEO_SRC = "/bengaluru_grid.mp4";

/**
 * Bengaluru Smart Grid showcase on Citizen Dashboard Hero.
 * Plays `frontend/public/bengaluru_grid.mp4`, with graceful fallback to `/img/city-street.jpg` if unavailable.
 */
export default function CitizenCityBackdrop({ className = "" }) {
  const [videoAvailable, setVideoAvailable] = useState(true);
  const [muted, setMuted] = useState(true);

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-2xl border border-[var(--cp-border)] bg-[#080D1C] ${className}`}
    >
      {videoAvailable ? (
        <>
          <video
            src={VIDEO_SRC}
            poster="/img/city-street.jpg"
            autoPlay
            loop
            muted={muted}
            playsInline
            preload="metadata"
            onError={() => setVideoAvailable(false)}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute Bengaluru Smart Grid video" : "Mute Bengaluru Smart Grid video"}
            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#080D1C]/80 border border-white/15 text-[#F5F7FF] hover:border-[#36D9F5] transition cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </>
      ) : (
        <>
          <img
            src="/img/city-street.jpg"
            alt="Bengaluru smart city horizon"
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#080D1C]/85 via-[#10182D]/45 to-[#5B8EFF]/25" />
        </>
      )}

      <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#080D1C]/80 border border-white/15 px-3 py-1 text-xs font-medium text-[#F5F7FF]">
        <MapPin className="h-3.5 w-3.5 text-[#36D9F5]" />
        <span>Bengaluru Smart Grid</span>
      </div>
    </div>
  );
}
