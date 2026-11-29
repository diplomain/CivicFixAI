import "dotenv/config";
import assert from "node:assert/strict";
import prisma from "../src/config/prisma.js";
import { app } from "../src/app.js";
import { persistImageBuffer } from "../src/config/cloudinary.js";
import { parseVideoUrl } from "../src/controllers/ad.controller.js";

// Valid 1x1 transparent PNG bytes
const TINY_PNG = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082",
  "hex"
);

async function run() {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const port = server.address().port;
  const BASE = `http://127.0.0.1:${port}/api`;

  let tempUserId = null;
  let tempIssueId = null;
  let tempAdId = null;

  try {
    console.log(`1. Testing Express health & Neon DB on port ${port}...`);
    const healthRes = await fetch(`${BASE}/health`);
    const health = await healthRes.json();
    assert.equal(healthRes.status, 200);
    assert.equal(health.status, "ok");
    assert.equal(health.database, "connected");
    console.log("   PASS: /api/health ->", health);

    console.log("2. Verifying migrated Neon PostgreSQL record counts...");
    const counts = {
      User: await prisma.user.count(),
      Issue: await prisma.issue.count(),
      IssueImage: await prisma.issueImage.count(),
      Comment: await prisma.comment.count(),
      Vote: await prisma.vote.count(),
      IssueStatusHistory: await prisma.issueStatusHistory.count(),
      AuthLog: await prisma.authLog.count(),
    };
    console.log("   Neon counts:", counts);
    assert.ok(counts.User >= 52, `Expected >= 52 users, got ${counts.User}`);
    assert.ok(counts.Issue >= 144, `Expected >= 144 issues, got ${counts.Issue}`);
    assert.ok(counts.IssueImage >= 15, `Expected >= 15 images, got ${counts.IssueImage}`);
    assert.ok(counts.Comment >= 207, `Expected >= 207 comments, got ${counts.Comment}`);
    assert.ok(counts.Vote >= 2260, `Expected >= 2260 votes, got ${counts.Vote}`);
    assert.ok(counts.IssueStatusHistory >= 487, `Expected >= 487 history rows, got ${counts.IssueStatusHistory}`);
    assert.ok(counts.AuthLog >= 396, `Expected >= 396 auth logs, got ${counts.AuthLog}`);
    console.log("   PASS: All 7 Neon PostgreSQL tables preserve all migrated SQLite records.");

    console.log("3. Testing Authentication & Hardcoded Fallback Removal...");
    const badLogin = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@civicfix.in", password: "admin@123" }),
    });
    assert.equal(badLogin.status, 401, "Removed fallback password admin@123 must be rejected");

    const loginRole = async (email, password) => {
      const r = await fetch(`${BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const d = await r.json();
      assert.equal(r.status, 200, `Login failed for ${email}: ${JSON.stringify(d)}`);
      return d;
    };

    const citizenAuth = await loginRole("user@civicfix.in", "user123");
    const adminAuth = await loginRole("admin@civicfix.in", "admin123");
    const engineerAuth = await loginRole("engineer@civicfix.in", "engineer123");
    assert.equal(citizenAuth.user.role, "USER");
    assert.equal(adminAuth.user.role, "ADMIN");
    assert.equal(engineerAuth.user.role, "ENGINEER");

    // Registration test
    const uniqueEmail = `test.citizen.${Date.now()}@civicfix.test`;
    const regRes = await fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Citizen",
        email: uniqueEmail,
        password: "StrongPassword123!",
        ward: "Ward 76 – Indiranagar",
      }),
    });
    const regData = await regRes.json();
    assert.equal(regRes.status, 201);
    tempUserId = regData.user.id;
    const meRes = await fetch(`${BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${regData.token}` },
    });
    assert.equal(meRes.status, 200);
    console.log("   PASS: Login, bcrypt verification, fallback removal, and registration verified.");

    console.log("4. Testing Role Permissions...");
    const forbiddenChecks = [
      [citizenAuth.token, "/issues/pending", 403],
      [citizenAuth.token, "/users", 403],
      [citizenAuth.token, "/auth-analytics/overview", 403],
      [citizenAuth.token, "/ads", 403],
      [engineerAuth.token, "/issues/pending", 403],
      [engineerAuth.token, "/ads", 403],
      [engineerAuth.token, "/ads/citizen", 403],
      [adminAuth.token, "/ads/citizen", 403],
    ];
    for (const [tok, endpoint, expectedStatus] of forbiddenChecks) {
      const r = await fetch(`${BASE}${endpoint}`, {
        headers: { Authorization: `Bearer ${tok}` },
      });
      assert.equal(r.status, expectedStatus, `Expected ${expectedStatus} on ${endpoint}, got ${r.status}`);
    }
    console.log("   PASS: All cross-role permission guards enforced.");

    console.log("5. Testing Issue CRUD, Case-Insensitive Search, Comments, Voting & Uploads...");
    const createIssRes = await fetch(`${BASE}/issues`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${citizenAuth.token}`,
      },
      body: JSON.stringify({
        title: "Temporary Verification Pothole Test",
        description: "Automated full-stack verification test issue with sufficient description length.",
        category: "ROAD",
        location: "100 Feet Road, Indiranagar",
        ward: "Ward 76 – Indiranagar",
      }),
    });
    const createdIss = await createIssRes.json();
    assert.equal(createIssRes.status, 201);
    assert.equal(typeof createdIss.ai?.confidence, "number");
    assert.ok(createdIss.ai?.mode);
    tempIssueId = createdIss.issue.id;

    // Approve & assign to engineer
    const approveRes = await fetch(`${BASE}/issues/${tempIssueId}/approve`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminAuth.token}`,
      },
      body: JSON.stringify({ engineerId: engineerAuth.user.id, note: "Test dispatch" }),
    });
    assert.equal(approveRes.status, 200);

    // Case-insensitive search on PostgreSQL
    const searchRes = await fetch(`${BASE}/issues?q=VERIFICATION+POTHOLE`, {
      headers: { Authorization: `Bearer ${citizenAuth.token}` },
    });
    const searchJson = await searchRes.json();
    assert.equal(searchRes.status, 200);
    assert.ok(searchJson.issues.some((i) => i.id === tempIssueId), "Case-insensitive PG search should match");

    // Comment
    const commentRes = await fetch(`${BASE}/issues/${tempIssueId}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${citizenAuth.token}`,
      },
      body: JSON.stringify({ body: "Automated test comment" }),
    });
    assert.equal(commentRes.status, 201);

    // Vote toggle
    const vote1 = await fetch(`${BASE}/issues/${tempIssueId}/upvote`, {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenAuth.token}` },
    });
    assert.equal((await vote1.json()).upvoted, true);
    const vote2 = await fetch(`${BASE}/issues/${tempIssueId}/upvote`, {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenAuth.token}` },
    });
    assert.equal((await vote2.json()).upvoted, false);

    // Engineer start & resolve
    const startRes = await fetch(`${BASE}/issues/${tempIssueId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${engineerAuth.token}`,
      },
      body: JSON.stringify({ status: "IN_PROGRESS" }),
    });
    assert.equal(startRes.status, 200);

    // Image upload validation (spoofed invalid bytes)
    const badFd = new FormData();
    badFd.append("images", new Blob(["not-a-png"], { type: "image/png" }), "bad.png");
    const badUpload = await fetch(`${BASE}/issues/${tempIssueId}/images`, {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenAuth.token}` },
      body: badFd,
    });
    assert.equal(badUpload.status, 400);

    // Valid PNG upload & delete
    const goodFd = new FormData();
    goodFd.append("images", new Blob([TINY_PNG], { type: "image/png" }), "tiny.png");
    const goodUpload = await fetch(`${BASE}/issues/${tempIssueId}/images`, {
      method: "POST",
      headers: { Authorization: `Bearer ${citizenAuth.token}` },
      body: goodFd,
    });
    const goodUploadJson = await goodUpload.json();
    assert.equal(goodUpload.status, 201);
    const uploadedImgId = goodUploadJson.images[0].id;
    const delImgRes = await fetch(`${BASE}/issues/${tempIssueId}/images/${uploadedImgId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${citizenAuth.token}` },
    });
    assert.equal(delImgRes.status, 200);

    // Verify production storage fails loudly if Cloudinary env vars are missing
    const prevNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    await assert.rejects(
      () => persistImageBuffer({ buffer: TINY_PNG, mimetype: "image/png", originalname: "t.png" }),
      /Persistent image storage is not configured/
    );
    process.env.NODE_ENV = prevNodeEnv;
    console.log("   PASS: Issue CRUD, PG search, comments, votes, transitions, and upload security verified.");

    console.log("6. Testing Advertisement URL Validation, Admin CRUD, and Citizen-Only Feed...");
    assert.equal(parseVideoUrl("<script>alert(1)</script>").valid, false);
    assert.equal(parseVideoUrl("frontend/public/video.mp4").valid, false);
    assert.equal(parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ").provider, "youtube");
    assert.ok(parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ").embedUrl.includes("youtube-nocookie.com"));
    assert.equal(parseVideoUrl("https://vimeo.com/12345678").provider, "vimeo");

    const createAdRes = await fetch(`${BASE}/ads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminAuth.token}`,
      },
      body: JSON.stringify({
        title: "Clean Water Awareness Campaign",
        advertiserName: "BWSSB Civic Initiative",
        description: "Report leaking municipal pipelines promptly through CivicFix.",
        videoUrl: "\frontend\public\video1.mp4",
               destinationUrl: "https://bwssb.karnataka.gov.in",
        placement: "DASHBOARD",
        isActive: true,
      }),
    });
    const createdAd = await createAdRes.json();
    assert.equal(createAdRes.status, 201);
    tempAdId = createdAd.ad.id;

    const citizenAds1 = await fetch(`${BASE}/ads/citizen`, {
      headers: { Authorization: `Bearer ${citizenAuth.token}` },
    });
    const citizenAds1Json = await citizenAds1.json();
    assert.equal(citizenAds1.status, 200);
    assert.ok(citizenAds1Json.ads.some((a) => a.id === tempAdId));

    // Toggle inactive -> hidden from citizen
    const toggleRes = await fetch(`${BASE}/ads/${tempAdId}/toggle`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${adminAuth.token}` },
    });
    assert.equal((await toggleRes.json()).ad.isActive, false);

    const citizenAds2 = await fetch(`${BASE}/ads/citizen`, {
      headers: { Authorization: `Bearer ${citizenAuth.token}` },
    });
    assert.ok(!(await citizenAds2.json()).ads.some((a) => a.id === tempAdId));
    console.log("   PASS: Advertisement validation, Admin CRUD, and Citizen-only visibility verified.");
  } finally {
    if (tempAdId) await prisma.advertisement.delete({ where: { id: tempAdId } }).catch(() => {});
    if (tempIssueId) await prisma.issue.delete({ where: { id: tempIssueId } }).catch(() => {});
    if (tempUserId) {
      await prisma.authLog.deleteMany({ where: { email: { contains: "test.citizen." } } }).catch(() => {});
      await prisma.user.delete({ where: { id: tempUserId } }).catch(() => {});
    }
    await prisma.$disconnect();
    server.close();
  }
  console.log("\nALL FULL-STACK VERIFICATION CHECKS PASSED.");
}

run().catch((err) => {
  console.error("FULL-STACK VERIFICATION FAILED:", err);
  process.exit(1);
});
