import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import prisma from "./config/prisma.js";
import { getCloudinaryConfig } from "./config/cloudinary.js";
import authRoutes from "./routes/auth.routes.js";
import issueRoutes from "./routes/issue.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import userRoutes from "./routes/user.routes.js";
import statsRoutes from "./routes/stats.routes.js";
import authAnalyticsRoutes from "./routes/authAnalytics.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import adRoutes from "./routes/ad.routes.js";
import { notFound, errorHandler } from "./middleware/error.js";

// Fail fast if JWT_SECRET is missing (in serverless, throw or exit cleanly)
if (!process.env.JWT_SECRET) {
  console.error("FATAL: JWT_SECRET environment variable is required");
  if (!process.env.VERCEL) {
    process.exit(1);
  }
}

export const app = express();

// Trust Vercel / reverse proxy headers for accurate rate limiting and IP logs
app.set("trust proxy", 1);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "..", "uploads");

// Security headers with Helmet (allow cross-origin images/embeds)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  })
);

// General API rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});
app.use(limiter);

// Stricter rate limiter for login & registration
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please try again after 15 minutes." },
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// Rate limiter for AI chat
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Chat rate limit reached. Please wait a moment." },
});
app.use("/api/ai/chat", chatLimiter);

// CORS configuration supporting production origins + local dev
const envOrigins = [
  process.env.CLIENT_ORIGIN,
  process.env.FRONTEND_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
]
  .filter(Boolean)
  .flatMap((v) => v.split(","))
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = Array.from(new Set(["http://localhost:5173", ...envOrigins]));
const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const clean = origin.replace(/\/+$/, "");
      if (
        allowedOrigins.includes(clean) ||
        allowedOrigins.includes("*") ||
        (!isProd &&
          /^http:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+)(:\d+)?$/.test(clean))
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(morgan(isProd ? "combined" : "dev"));

// Local uploads serving (development & preserved legacy files if present)
if (fs.existsSync(uploadsDir)) {
  app.use("/uploads", express.static(uploadsDir));
}

app.get("/api/health", async (req, res) => {
  let dbStatus = "disconnected";
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = "connected";
  } catch {
    dbStatus = "error";
  }

  const cloudinary = getCloudinaryConfig();
  const ok = dbStatus === "connected";

  res.status(ok ? 200 : 503).json({
    status: ok ? "ok" : "degraded",
    name: "CivicFix API",
    version: "2.0.0",
    database: dbStatus,
    storage: cloudinary.configured ? "cloudinary" : isProd ? "unconfigured" : "local-dev",
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (req, res) =>
  res.json({ name: "CivicFix API", version: "2.0.0", docs: "/api" })
);

app.use("/api/auth", authRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/users", userRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/auth-analytics", authAnalyticsRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/ads", adRoutes);
// Comment routes are mounted under /api/issues/:id/comments
app.use("/api", commentRoutes);

app.use(notFound);
app.use(errorHandler);
