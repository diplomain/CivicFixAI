import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import { DatabaseSync } from "node:sqlite";
import { PrismaClient } from "@prisma/client";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sqlitePath = path.resolve(__dirname, "..", "prisma", "dev.db");

const prisma = new PrismaClient();
const sqlite = new DatabaseSync(sqlitePath, { readOnly: true });

const toDate = (val) => {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number") return new Date(val);
  return new Date(val);
};

const toBool = (val) => Boolean(val === 1 || val === true || val === "true");

async function main() {
  console.log("Reading SQLite source:", sqlitePath);

  const users = sqlite.prepare('SELECT * FROM "User" ORDER BY id ASC').all();
  const issues = sqlite.prepare('SELECT * FROM "Issue" ORDER BY id ASC').all();
  const images = sqlite.prepare('SELECT * FROM "IssueImage" ORDER BY id ASC').all();
  const comments = sqlite.prepare('SELECT * FROM "Comment" ORDER BY id ASC').all();
  const votes = sqlite.prepare('SELECT * FROM "Vote" ORDER BY id ASC').all();
  const history = sqlite.prepare('SELECT * FROM "IssueStatusHistory" ORDER BY id ASC').all();
  const authLogs = sqlite.prepare('SELECT * FROM "AuthLog" ORDER BY id ASC').all();

  const expected = {
    User: users.length,
    Issue: issues.length,
    IssueImage: images.length,
    Comment: comments.length,
    Vote: votes.length,
    IssueStatusHistory: history.length,
    AuthLog: authLogs.length,
  };
  console.log("SQLite record counts:", expected);

  // Safety check: ensure target Neon tables are empty so we never overwrite production data
  const existingCounts = {
    User: await prisma.user.count(),
    Issue: await prisma.issue.count(),
    IssueImage: await prisma.issueImage.count(),
    Comment: await prisma.comment.count(),
    Vote: await prisma.vote.count(),
    IssueStatusHistory: await prisma.issueStatusHistory.count(),
    AuthLog: await prisma.authLog.count(),
  };

  const totalExisting = Object.values(existingCounts).reduce((a, b) => a + b, 0);
  if (totalExisting > 0) {
    console.error("ABORT: Target PostgreSQL database is not empty:", existingCounts);
    console.error("Refusing to overwrite or duplicate existing data.");
    process.exit(1);
  }

  console.log("Target Neon tables are empty. Starting migration...");

  await prisma.user.createMany({
    data: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      password: u.password,
      role: u.role || "USER",
      ward: u.ward ?? null,
      department: u.department ?? null,
      phone: u.phone ?? null,
      preferredLanguage: u.preferredLanguage || "en",
      createdAt: toDate(u.createdAt) || new Date(),
    })),
  });
  console.log(`Migrated User: ${users.length}`);

  await prisma.issue.createMany({
    data: issues.map((i) => ({
      id: i.id,
      title: i.title,
      description: i.description,
      category: i.category,
      location: i.location,
      ward: i.ward ?? null,
      landmark: i.landmark ?? null,
      latitude: i.latitude ?? null,
      longitude: i.longitude ?? null,
      status: i.status || "PENDING_APPROVAL",
      priority: i.priority || "MEDIUM",
      upvotes: i.upvotes ?? 0,
      aiCategory: i.aiCategory ?? null,
      aiPriority: i.aiPriority ?? null,
      aiDepartment: i.aiDepartment ?? null,
      approvedById: i.approvedById ?? null,
      approvedAt: toDate(i.approvedAt),
      rejectionReason: i.rejectionReason ?? null,
      assignedToId: i.assignedToId ?? null,
      assignedAt: toDate(i.assignedAt),
      startedAt: toDate(i.startedAt),
      createdAt: toDate(i.createdAt) || new Date(),
      updatedAt: toDate(i.updatedAt) || new Date(),
      resolvedAt: toDate(i.resolvedAt),
      resolutionNote: i.resolutionNote ?? null,
      userId: i.userId,
    })),
  });
  console.log(`Migrated Issue: ${issues.length}`);

  await prisma.issueImage.createMany({
    data: images.map((img) => ({
      id: img.id,
      url: img.url,
      createdAt: toDate(img.createdAt) || new Date(),
      issueId: img.issueId,
    })),
  });
  console.log(`Migrated IssueImage: ${images.length}`);

  await prisma.comment.createMany({
    data: comments.map((c) => ({
      id: c.id,
      body: c.body,
      isOfficial: toBool(c.isOfficial),
      createdAt: toDate(c.createdAt) || new Date(),
      userId: c.userId,
      issueId: c.issueId,
    })),
  });
  console.log(`Migrated Comment: ${comments.length}`);

  // Chunk votes in batches of 500 for smooth insertion
  for (let idx = 0; idx < votes.length; idx += 500) {
    const chunk = votes.slice(idx, idx + 500);
    await prisma.vote.createMany({
      data: chunk.map((v) => ({
        id: v.id,
        userId: v.userId,
        issueId: v.issueId,
      })),
    });
  }
  console.log(`Migrated Vote: ${votes.length}`);

  await prisma.issueStatusHistory.createMany({
    data: history.map((h) => ({
      id: h.id,
      issueId: h.issueId,
      fromStatus: h.fromStatus ?? null,
      toStatus: h.toStatus,
      changedById: h.changedById,
      note: h.note ?? null,
      createdAt: toDate(h.createdAt) || new Date(),
    })),
  });
  console.log(`Migrated IssueStatusHistory: ${history.length}`);

  await prisma.authLog.createMany({
    data: authLogs.map((a) => ({
      id: a.id,
      eventType: a.eventType,
      email: a.email ?? null,
      role: a.role ?? null,
      ipAddress: a.ipAddress ?? null,
      userAgent: a.userAgent ?? null,
      failureReason: a.failureReason ?? null,
      createdAt: toDate(a.createdAt) || new Date(),
    })),
  });
  console.log(`Migrated AuthLog: ${authLogs.length}`);

  // Reset PostgreSQL sequences to MAX(id)
  const tables = ["User", "Issue", "IssueImage", "Comment", "Vote", "IssueStatusHistory", "AuthLog", "Advertisement"];
  for (const table of tables) {
    await prisma.$executeRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 0) + 1, false)`
    );
  }
  console.log("PostgreSQL sequences reset.");

  // Verify counts
  const actual = {
    User: await prisma.user.count(),
    Issue: await prisma.issue.count(),
    IssueImage: await prisma.issueImage.count(),
    Comment: await prisma.comment.count(),
    Vote: await prisma.vote.count(),
    IssueStatusHistory: await prisma.issueStatusHistory.count(),
    AuthLog: await prisma.authLog.count(),
  };

  console.log("Neon PostgreSQL record counts:", actual);
  for (const [k, v] of Object.entries(expected)) {
    if (actual[k] !== v) {
      throw new Error(`Count mismatch on ${k}: expected ${v}, got ${actual[k]}`);
    }
  }

  // Verify representative relationships
  const sampleIssue = await prisma.issue.findFirst({
    where: { images: { some: {} } },
    include: {
      user: { select: { id: true, email: true, role: true } },
      images: true,
      comments: { take: 2, include: { user: { select: { id: true, role: true } } } },
      statusHistory: { take: 2 },
    },
  });
  console.log("Representative relation check:", {
    issueId: sampleIssue?.id,
    reporterEmail: sampleIssue?.user?.email,
    imageCount: sampleIssue?.images?.length,
    sampleImageUrl: sampleIssue?.images?.[0]?.url,
    commentCount: sampleIssue?.comments?.length,
    historyCount: sampleIssue?.statusHistory?.length,
  });

  console.log("Migration and verification completed successfully.");
}

main()
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    sqlite.close();
    await prisma.$disconnect();
  });
