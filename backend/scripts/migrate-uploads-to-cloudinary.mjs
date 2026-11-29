import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";
import { getCloudinaryConfig, localUploadsDir, persistImageBuffer } from "../config/cloudinary.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

const EXT_TO_MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

async function main() {
  const cfg = getCloudinaryConfig();
  if (!cfg.configured) {
    console.error("ERROR: Cloudinary credentials are not set in environment.");
    console.error("Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET before migrating local uploads.");
    process.exit(1);
  }

  const localImages = await prisma.issueImage.findMany({
    where: { url: { startsWith: "/uploads/" } },
    orderBy: { id: "asc" },
  });

  console.log(`Found ${localImages.length} IssueImage rows referencing /uploads/`);
  let migrated = 0;
  let skipped = 0;

  for (const img of localImages) {
    const filename = path.basename(img.url);
    const localPath = path.join(localUploadsDir, filename);
    if (!fs.existsSync(localPath)) {
      console.warn(`SKIP #${img.id}: local file missing at ${localPath}`);
      skipped++;
      continue;
    }

    const buffer = await fs.promises.readFile(localPath);
    const ext = path.extname(filename).toLowerCase();
    const mimetype = EXT_TO_MIME[ext] || "image/jpeg";

    const stored = await persistImageBuffer({
      buffer,
      mimetype,
      originalname: filename,
      folder: "civicfix/issues",
    });

    await prisma.issueImage.update({
      where: { id: img.id },
      data: { url: stored.url, publicId: stored.publicId },
    });

    const check = await fetch(stored.url, { method: "HEAD" });
    if (!check.ok) {
      throw new Error(`Verification failed for uploaded image #${img.id}: HTTP ${check.status}`);
    }

    migrated++;
    console.log(`Migrated #${img.id} (issue ${img.issueId}) -> ${stored.url}`);
  }

  console.log(`Done. Migrated: ${migrated}, Skipped: ${skipped}. Local files in ${localUploadsDir} were preserved.`);
}

main()
  .catch((err) => {
    console.error("Upload migration failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
