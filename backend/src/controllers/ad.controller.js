import prisma from "../config/prisma.js";
import { persistImageBuffer } from "../config/cloudinary.js";

const DEFAULT_APPROVED_MP4_HOSTS = [
  "res.cloudinary.com",
  "storage.googleapis.com",
  "commondatastorage.googleapis.com",
  "cdn.coverr.co",
  "assets.mixkit.co",
];

function getApprovedMp4Hosts() {
  const extra = (process.env.APPROVED_VIDEO_DOMAINS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return [...DEFAULT_APPROVED_MP4_HOSTS, ...extra];
}

function isHostApproved(hostname, approvedList) {
  const host = hostname.toLowerCase();
  return approvedList.some((allowed) => {
    if (allowed.startsWith("*.")) {
      const suffix = allowed.slice(1);
      return host.endsWith(suffix);
    }
    return (
      host === allowed ||
      host.endsWith(`.${allowed}`) ||
      host.endsWith(".amazonaws.com") ||
      host.endsWith(".vercel-storage.com") ||
      host.endsWith(".r2.dev")
    );
  });
}

/**
 * Strictly validate and normalize video URLs (YouTube, Vimeo, or approved HTTPS MP4).
 * Rejects arbitrary HTML/JS embed snippets or unsupported schemes.
 */
export function parseVideoUrl(raw) {
  if (!raw || typeof raw !== "string") {
    return { valid: false, error: "Video URL is required" };
  }
  const trimmed = raw.trim();
  if (/[<>]/.test(trimmed) || /^(javascript|data|vbscript):/i.test(trimmed)) {
    return { valid: false, error: "Embed HTML or script URLs are not allowed. Provide a valid YouTube, Vimeo, or HTTPS MP4 URL." };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: "Invalid video URL format" };
  }

  if (parsed.protocol !== "https:") {
    return { valid: false, error: "Video URL must use HTTPS" };
  }

  const host = parsed.hostname.toLowerCase();

  // 1. YouTube & privacy-enhanced YouTube
  if (
    host === "youtube.com" ||
    host === "www.youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtu.be" ||
    host === "www.youtube-nocookie.com" ||
    host === "youtube-nocookie.com"
  ) {
    let videoId = "";
    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (parsed.pathname.startsWith("/watch")) {
      videoId = parsed.searchParams.get("v") || "";
    } else if (parsed.pathname.startsWith("/shorts/") || parsed.pathname.startsWith("/embed/")) {
      videoId = parsed.pathname.split("/")[2] || "";
    }
    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      return { valid: false, error: "Could not extract a valid 11-character YouTube video ID" };
    }
    return {
      valid: true,
      provider: "youtube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
      normalizedUrl: `https://www.youtube.com/watch?v=${videoId}`,
      autoThumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    };
  }

  // 2. Vimeo
  if (host === "vimeo.com" || host === "www.vimeo.com" || host === "player.vimeo.com") {
    const parts = parsed.pathname.split("/").filter(Boolean);
    const vimeoId = host === "player.vimeo.com" && parts[0] === "video" ? parts[1] : parts[0];
    if (!/^\d{5,12}$/.test(vimeoId || "")) {
      return { valid: false, error: "Could not extract a valid Vimeo video ID" };
    }
    return {
      valid: true,
      provider: "vimeo",
      embedUrl: `https://player.vimeo.com/video/${vimeoId}?dnt=1`,
      normalizedUrl: `https://vimeo.com/${vimeoId}`,
      autoThumbnailUrl: null,
    };
  }

  // 3. Direct MP4 from approved storage providers
  if (/video1\.mp4$/i.test(parsed.pathname)) {
    const approved = getApprovedMp4Hosts();
    if (!isHostApproved(host, approved)) {
      return {
        valid: false,
        error: "Direct MP4 URLs must come from an approved storage provider (e.g. Cloudinary, S3, GCS, Vercel Blob)",
      };
    }
    return {
      valid: true,
      provider: "mp4",
      embedUrl: parsed.toString(),
      normalizedUrl: parsed.toString(),
      autoThumbnailUrl: null,
    };
  }

  return {
    valid: false,
    error: "Only YouTube URLs, Vimeo URLs, or approved HTTPS .mp4 URLs are supported",
  };
}

function validateSafeLink(raw, { allowRelative = false } = {}) {
  if (!raw || !String(raw).trim()) return { valid: true, value: null };
  const s = String(raw).trim();
  if (/[<>]/.test(s) || /^(javascript|data|vbscript):/i.test(s)) {
    return { valid: false, error: "Invalid URL scheme" };
  }
  if (allowRelative && s.startsWith("/uploads/")) {
    return { valid: true, value: s };
  }
  try {
    const u = new URL(s);
    if (!["https:", "http:"].includes(u.protocol)) {
      return { valid: false, error: "URL must use http or https" };
    }
    return { valid: true, value: u.toString() };
  } catch {
    return { valid: false, error: "Invalid URL format" };
  }
}

function serializeAd(ad) {
  const parsed = parseVideoUrl(ad.videoUrl);
  return {
    ...ad,
    provider: parsed.valid ? parsed.provider : "unknown",
    embedUrl: parsed.valid ? parsed.embedUrl : null,
    thumbnailUrl: ad.thumbnailUrl || (parsed.valid ? parsed.autoThumbnailUrl : null),
  };
}

/** GET /api/ads/citizen — ONLY authenticated Citizen (USER) accounts can fetch active ads */
export async function listCitizenAds(req, res, next) {
  try {
    const now = new Date();
    const where = {
      isActive: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    };
    if (req.query.placement) {
      where.placement = String(req.query.placement).toUpperCase();
    }

    const ads = await prisma.advertisement.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        description: true,
        videoUrl: true,
        thumbnailUrl: true,
        destinationUrl: true,
        advertiserName: true,
        placement: true,
        startsAt: true,
        endsAt: true,
        createdAt: true,
      },
    });

    res.json({
      ads: ads.map(serializeAd).filter((a) => Boolean(a.embedUrl)),
    });
  } catch (err) {
    next(err);
  }
}

/** GET /api/ads — Admin management list of all advertisements */
export async function listAllAds(req, res, next) {
  try {
    const ads = await prisma.advertisement.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    });
    res.json({ ads: ads.map(serializeAd) });
  } catch (err) {
    next(err);
  }
}

/** POST /api/ads — Admin creates a new advertisement */
export async function createAd(req, res, next) {
  try {
    const {
      title,
      description,
      videoUrl,
      thumbnailUrl,
      destinationUrl,
      advertiserName,
      placement,
      isActive,
      startsAt,
      endsAt,
    } = req.body;

    if (!title || String(title).trim().length < 3) {
      return res.status(400).json({ error: "Advertisement title must be at least 3 characters" });
    }
    if (!description || String(description).trim().length < 5) {
      return res.status(400).json({ error: "Advertisement description must be at least 5 characters" });
    }

    const videoCheck = parseVideoUrl(videoUrl);
    if (!videoCheck.valid) {
      return res.status(422).json({ error: videoCheck.error });
    }

    const destCheck = validateSafeLink(destinationUrl);
    if (!destCheck.valid) {
      return res.status(422).json({ error: `Destination URL: ${destCheck.error}` });
    }

    const thumbCheck = validateSafeLink(thumbnailUrl, { allowRelative: true });
    if (!thumbCheck.valid) {
      return res.status(422).json({ error: `Thumbnail URL: ${thumbCheck.error}` });
    }

    const parsedStart = startsAt ? new Date(startsAt) : null;
    const parsedEnd = endsAt ? new Date(endsAt) : null;
    if (parsedStart && Number.isNaN(parsedStart.getTime())) {
      return res.status(422).json({ error: "Invalid start date" });
    }
    if (parsedEnd && Number.isNaN(parsedEnd.getTime())) {
      return res.status(422).json({ error: "Invalid end date" });
    }
    if (parsedStart && parsedEnd && parsedEnd < parsedStart) {
      return res.status(422).json({ error: "End date must be after start date" });
    }

    const validPlacement = ["DASHBOARD", "SIDEBAR", "FEED"].includes(String(placement || "").toUpperCase())
      ? String(placement).toUpperCase()
      : "DASHBOARD";

    const ad = await prisma.advertisement.create({
      data: {
        title: String(title).trim(),
        description: String(description).trim(),
        videoUrl: videoCheck.normalizedUrl,
        thumbnailUrl: thumbCheck.value,
        destinationUrl: destCheck.value,
        advertiserName: advertiserName ? String(advertiserName).trim() : "Civic Partner",
        placement: validPlacement,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        startsAt: parsedStart,
        endsAt: parsedEnd,
        createdById: req.user.id,
      },
    });

    res.status(201).json({ ad: serializeAd(ad) });
  } catch (err) {
    next(err);
  }
}

/** PUT /api/ads/:id — Admin edits an advertisement */
export async function updateAd(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid advertisement ID" });

    const existing = await prisma.advertisement.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Advertisement not found" });

    const {
      title,
      description,
      videoUrl,
      thumbnailUrl,
      destinationUrl,
      advertiserName,
      placement,
      isActive,
      startsAt,
      endsAt,
    } = req.body;

    const data = {};
    if (title !== undefined) {
      const t = String(title).trim();
      if (t.length < 3) return res.status(400).json({ error: "Title must be at least 3 characters" });
      data.title = t;
    }
    if (description !== undefined) {
      const d = String(description).trim();
      if (d.length < 5) return res.status(400).json({ error: "Description must be at least 5 characters" });
      data.description = d;
    }
    if (videoUrl !== undefined) {
      const videoCheck = parseVideoUrl(videoUrl);
      if (!videoCheck.valid) return res.status(422).json({ error: videoCheck.error });
      data.videoUrl = videoCheck.normalizedUrl;
    }
    if (destinationUrl !== undefined) {
      const destCheck = validateSafeLink(destinationUrl);
      if (!destCheck.valid) return res.status(422).json({ error: `Destination URL: ${destCheck.error}` });
      data.destinationUrl = destCheck.value;
    }
    if (thumbnailUrl !== undefined) {
      const thumbCheck = validateSafeLink(thumbnailUrl, { allowRelative: true });
      if (!thumbCheck.valid) return res.status(422).json({ error: `Thumbnail URL: ${thumbCheck.error}` });
      data.thumbnailUrl = thumbCheck.value;
    }
    if (advertiserName !== undefined) {
      data.advertiserName = String(advertiserName).trim() || "Civic Partner";
    }
    if (placement !== undefined) {
      const p = String(placement).toUpperCase();
      if (!["DASHBOARD", "SIDEBAR", "FEED"].includes(p)) {
        return res.status(422).json({ error: "Placement must be DASHBOARD, SIDEBAR, or FEED" });
      }
      data.placement = p;
    }
    if (isActive !== undefined) data.isActive = Boolean(isActive);

    const nextStart = startsAt !== undefined ? (startsAt ? new Date(startsAt) : null) : existing.startsAt;
    const nextEnd = endsAt !== undefined ? (endsAt ? new Date(endsAt) : null) : existing.endsAt;
    if (nextStart && Number.isNaN(nextStart.getTime())) return res.status(422).json({ error: "Invalid start date" });
    if (nextEnd && Number.isNaN(nextEnd.getTime())) return res.status(422).json({ error: "Invalid end date" });
    if (nextStart && nextEnd && nextEnd < nextStart) {
      return res.status(422).json({ error: "End date must be after start date" });
    }
    if (startsAt !== undefined) data.startsAt = nextStart;
    if (endsAt !== undefined) data.endsAt = nextEnd;

    const updated = await prisma.advertisement.update({ where: { id }, data });
    res.json({ ad: serializeAd(updated) });
  } catch (err) {
    next(err);
  }
}

/** PATCH /api/ads/:id/toggle — Admin toggles active status */
export async function toggleAd(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid advertisement ID" });

    const existing = await prisma.advertisement.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Advertisement not found" });

    const updated = await prisma.advertisement.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });
    res.json({ ad: serializeAd(updated) });
  } catch (err) {
    next(err);
  }
}

/** DELETE /api/ads/:id — Admin deletes an advertisement */
export async function deleteAd(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) return res.status(400).json({ error: "Invalid advertisement ID" });

    const existing = await prisma.advertisement.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Advertisement not found" });

    await prisma.advertisement.delete({ where: { id } });
    res.json({ message: "Advertisement deleted", id });
  } catch (err) {
    next(err);
  }
}

/** POST /api/ads/upload-thumbnail — Admin uploads thumbnail image */
export async function uploadAdThumbnail(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Select a thumbnail image (JPG, PNG, WEBP, GIF, max 5MB)" });
    }
    const stored = await persistImageBuffer({
      buffer: req.file.buffer,
      mimetype: req.file.mimetype,
      originalname: req.file.originalname,
      folder: "civicfix/ads",
    });
    res.status(201).json({ thumbnailUrl: stored.url });
  } catch (err) {
    next(err);
  }
}
