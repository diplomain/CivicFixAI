import { useEffect, useState } from "react";
import { ExternalLink, Play, Volume2, X } from "lucide-react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

function isDirectVideo(url = "") {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);
}

function normalizeEmbedUrl(url = "") {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com") && parsed.searchParams.get("v")) {
      return `https://www.youtube-nocookie.com/embed/${parsed.searchParams.get("v")}?rel=0&modestbranding=1`;
    }
    if (parsed.hostname === "youtu.be") {
      return `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}?rel=0&modestbranding=1`;
    }
    if (parsed.hostname === "vimeo.com") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    return url;
  }
  return url;
}

function CitizenAdItem({ ad, compact = false }) {
  const [loaded, setLoaded] = useState(!compact);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !ad) return null;

  const direct = isDirectVideo(ad.videoUrl);
  const embedSrc = direct ? ad.videoUrl : normalizeEmbedUrl(ad.videoUrl);

  return (
    <article className="cf-aurora-panel cf-aurora-hover overflow-hidden rounded-2xl p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#245FCC]/12 dark:bg-[#5B8EFF]/20 border border-[#245FCC]/25 dark:border-[#5B8EFF]/35 px-2.5 py-0.5 text-xs font-semibold text-[#245FCC] dark:text-[#36D9F5]">
              Sponsored
            </span>
            {ad.advertiserName && (
              <span className="truncate text-xs font-medium cf-text-muted">
                {ad.advertiserName}
              </span>
            )}
          </div>
          <h4 className="mt-1.5 truncate text-base font-semibold cf-text-primary">{ad.title}</h4>
          {ad.description && !compact && (
            <p className="mt-1 line-clamp-2 text-sm cf-text-secondary">{ad.description}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss advertisement"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--cp-border)] bg-[var(--cp-bg-secondary)] cf-text-secondary hover:cf-text-primary transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--cp-border)] bg-[#080D1C]">
        {!loaded ? (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="group relative flex h-full w-full items-center justify-center overflow-hidden bg-[#10182D] cursor-pointer"
          >
            {ad.thumbnailUrl && (
              <img
                src={ad.thumbnailUrl}
                alt={ad.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-65 transition duration-300 group-hover:scale-105"
              />
            )}
            <div className="relative z-10 flex flex-col items-center gap-2">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#5B8EFF] text-[#080D1C] shadow-lg transition group-hover:scale-105">
                <Play className="h-5 w-5 fill-current ml-0.5" />
              </span>
              <span className="rounded-full bg-[#080D1C]/85 border border-white/15 px-3 py-1 text-xs font-semibold text-[#F5F7FF]">
                Play Broadcast
              </span>
            </div>
          </button>
        ) : direct ? (
          <video
            src={embedSrc}
            poster={ad.thumbnailUrl || undefined}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        ) : (
          <iframe
            src={embedSrc}
            title={ad.title || "Citizen civic partner broadcast"}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        )}
      </div>

      {ad.ctaUrl && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 cf-text-muted">
            <Volume2 className="h-4 w-4 text-[#087F5B] dark:text-[#39D6A0]" />
            Citizen partner message
          </span>
          <a
            href={ad.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#245FCC] dark:bg-[#5B8EFF] px-3.5 py-2 text-xs font-semibold text-white dark:text-[#080D1C] hover:brightness-110 transition"
          >
            <span>{ad.ctaLabel || "Learn More"}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </article>
  );
}

/**
 * Displays active Citizen-only video advertisements strictly for role === "USER".
 * Never rendered for ADMIN, ENGINEER, or unauthenticated visitors.
 */
export default function CitizenAdSection({ placement = "DASHBOARD", compact = false }) {
  const { user } = useAuth();
  const [ads, setAds] = useState([]);

  useEffect(() => {
    if (user?.role !== "USER") return;
    let cancelled = false;
    api
      .get("/ads/citizen", { params: { placement } })
      .then((res) => {
        if (!cancelled) {
          const list = Array.isArray(res.data?.ads) ? res.data.ads : Array.isArray(res.data) ? res.data : [];
          setAds(list);
        }
      })
      .catch(() => {
        if (!cancelled) setAds([]);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.role, placement]);

  if (user?.role !== "USER" || ads.length === 0) return null;

  return (
    <div className="grid gap-4">
      {ads.slice(0, compact ? 1 : 2).map((ad) => (
        <CitizenAdItem key={ad.id} ad={ad} compact={compact} />
      ))}
    </div>
  );
}
