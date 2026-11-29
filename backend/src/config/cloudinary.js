import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const localUploadsDir = path.join(__dirname, "..", "..", "uploads");

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_MIME_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export function isProductionRuntime() {
  return process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
}

export function getCloudinaryConfig() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();
  return {
    cloudName,
    apiKey,
    apiSecret,
    configured: Boolean(cloudName && apiKey && apiSecret),
  };
}

/** Validate image magic bytes to prevent spoofed file extensions/MIME types. */
export function hasValidImageSignature(buffer, mimetype) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  if (mimetype === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimetype === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimetype === "image/gif") {
    const hdr = buffer.subarray(0, 6).toString("ascii");
    return hdr === "GIF87a" || hdr === "GIF89a";
  }
  if (mimetype === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

function signParams(params, apiSecret) {
  const serialized = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto.createHash("sha1").update(serialized + apiSecret).digest("hex");
}

/**
 * Upload an image buffer to Cloudinary (or local disk in non-production when Cloudinary is not configured).
 * In production/Vercel, missing Cloudinary configuration throws an explicit 503 error.
 */
export async function persistImageBuffer({ buffer, mimetype, originalname = "upload.jpg", folder = "civicfix/issues" }) {
  if (!ALLOWED_MIME_EXT[mimetype]) {
    const err = new Error("Only JPG, PNG, WEBP, or GIF images are allowed");
    err.status = 400;
    throw err;
  }
  if (!hasValidImageSignature(buffer, mimetype)) {
    const err = new Error("Uploaded file content does not match a valid image format");
    err.status = 400;
    throw err;
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    const err = new Error("Image too large — max 5MB per file");
    err.status = 400;
    throw err;
  }

  const cfg = getCloudinaryConfig();

  if (cfg.configured) {
    const timestamp = Math.floor(Date.now() / 1000);
    const safeBase = path
      .basename(originalname, path.extname(originalname))
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 32) || "civic";
    const publicId = `${safeBase}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

    const signPayload = { folder, public_id: publicId, timestamp };
    const signature = signParams(signPayload, cfg.apiSecret);

    const form = new FormData();
    form.append("file", new Blob([buffer], { type: mimetype }), `${publicId}${ALLOWED_MIME_EXT[mimetype]}`);
    form.append("api_key", cfg.apiKey);
    form.append("timestamp", String(timestamp));
    form.append("folder", folder);
    form.append("public_id", publicId);
    form.append("signature", signature);

    const resp = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`, {
      method: "POST",
      body: form,
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.secure_url) {
      const err = new Error(data?.error?.message || "Failed to upload image to Cloudinary");
      err.status = 502;
      throw err;
    }

    return {
      url: data.secure_url,
      publicId: data.public_id,
      provider: "cloudinary",
    };
  }

  // Production must NEVER silently fall back to temporary local filesystem
  if (isProductionRuntime()) {
    const err = new Error(
      "Persistent image storage is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
    err.status = 503;
    throw err;
  }

  // Development-only local disk fallback
  fs.mkdirSync(localUploadsDir, { recursive: true });
  const ext = ALLOWED_MIME_EXT[mimetype];
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(localUploadsDir, filename);
  await fs.promises.writeFile(fullPath, buffer);

  return {
    url: `/uploads/${filename}`,
    publicId: null,
    provider: "local",
  };
}

export async function removeStoredImage({ url, publicId }) {
  const cfg = getCloudinaryConfig();
  if (publicId && cfg.configured) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = signParams({ public_id: publicId, timestamp }, cfg.apiSecret);
      const form = new FormData();
      form.append("public_id", publicId);
      form.append("api_key", cfg.apiKey);
      form.append("timestamp", String(timestamp));
      form.append("signature", signature);
      await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/destroy`, {
        method: "POST",
        body: form,
      });
    } catch (e) {
      console.warn("Cloudinary delete failed:", e?.message || e);
    }
    return;
  }

  if (url && url.startsWith("/uploads/") && !isProductionRuntime()) {
    const safeName = path.basename(url);
    fs.unlink(path.join(localUploadsDir, safeName), () => {});
  }
}
