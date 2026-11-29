# CivicFix AI – Immersive Smart City Grievance & Operations Platform

<p align="center">
  <strong>Building Smarter Cities, Together.</strong>
</p>

A full-stack smart city grievance management platform connecting Citizens, Municipal Administrators, and Field Engineers with role-based glassmorphism dashboards, an interactive 3D Bengaluru homepage, MapLibre 3D GIS mapping, Neon PostgreSQL via Prisma 6, and Cloudinary persistent media storage.

## Key Features

- **Immersive 3D Homepage**: Procedural Bengaluru-inspired React Three Fiber / Three.js city twin, GSAP ScrollTrigger choreography, Framer Motion micro-interactions, WebGL fallback, and live PostgreSQL telemetry.
- **3D Smart City Map**: MapLibre GL JS 3D ward extrusions and color-coded complaint pins with 2D Leaflet fallback and accessible list view.
- **Role-Based Glassmorphism Themes**:
  - **Admin**: Royal Navy & Gold Command Center + Advertisement Management.
  - **Citizen**: Emerald & Teal Light Glassmorphism Portal + Citizen-Only 16:9 Sponsored Video Cards.
  - **Engineer**: Indigo & Cyan Field Operations Workspace.
- **Transparent AI Triage & Duplicate Radar**: Deterministic multilingual NLP classification across 14 languages (with explicit review disclaimer) and 100-meter proximity duplicate detection.
- **Production Security & Storage**: `bcryptjs` password hashing, JWT role guards, Helmet headers, rate limiting, magic-byte upload validation, Cloudinary production storage, and Vercel single-project serverless configuration.

## Technology Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS 4, Three.js / `@react-three/fiber`, `maplibre-gl`, Leaflet, GSAP, Framer Motion, Recharts, `i18next`.
- **Backend**: Node.js (ESM), Express 4, Prisma 6, `bcryptjs`, `jsonwebtoken`, `helmet`, `express-rate-limit`, `multer`.
- **Database**: Neon PostgreSQL (`DATABASE_URL` pooled + `DATABASE_URL_UNPOOLED` direct migrations).
- **Storage & Hosting**: Cloudinary image storage + Vercel (`vercel.json` + `api/index.js`).

## Local Setup

1. Copy `.env.example` and `backend/.env.example` to `.env` / `backend/.env` and fill in your Neon PostgreSQL, `JWT_SECRET`, and Cloudinary credentials.
2. Install dependencies:
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```
3. Validate & migrate database:
   ```bash
   cd backend
   npx prisma generate --schema=prisma/schema.prisma
   npx prisma migrate deploy --schema=prisma/schema.prisma
   ```
4. Run locally:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

## Production Verification Checklist

- Set `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `JWT_SECRET`, `NODE_ENV=production`, `FRONTEND_URL`, `CLIENT_ORIGIN`, `VITE_API_URL=/api`, and `CLOUDINARY_*` in Vercel Project Settings.
- Verify `GET /api/health` returns `{"status":"ok","database":"connected","storage":"cloudinary"}`.
