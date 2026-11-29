import multer from "multer";
import prisma from "../config/prisma.js";
import {
  ALLOWED_MIME_EXT,
  MAX_IMAGE_BYTES,
  persistImageBuffer,
  removeStoredImage,
} from "../config/cloudinary.js";

const memoryStorage = multer.memoryStorage();

const issueUploader = multer({
  storage: memoryStorage,
  limits: { fileSize: MAX_IMAGE_BYTES, files: 5 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_EXT[file.mimetype]) return cb(null, true);
    cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed"));
  },
}).array("images", 5);

const singleImageUploader = (fieldName) =>
  multer({
    storage: memoryStorage,
    limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
    fileFilter: (req, file, cb) => {
      if (ALLOWED_MIME_EXT[file.mimetype]) return cb(null, true);
      cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed"));
    },
  }).single(fieldName);

/** multer wrapper that converts errors into normal next(err) with a 400 status */
export function uploadImagesMw(req, res, next) {
  issueUploader(req, res, (err) => {
    if (err) {
      return next({ status: 400, message: err.message, code: err.code });
    }
    next();
  });
}

export function uploadSingleImageMw(fieldName = "image") {
  const mw = singleImageUploader(fieldName);
  return (req, res, next) => {
    mw(req, res, (err) => {
      if (err) {
        return next({ status: 400, message: err.message, code: err.code });
      }
      next();
    });
  };
}

/** POST /api/issues/:id/images — owner or staff attach photos (max 5, field name "images") */
export async function addImages(req, res, next) {
  try {
    const issueId = parseInt(req.params.id, 10);
    if (!Number.isFinite(issueId)) {
      return res.status(400).json({ error: "Invalid issue ID" });
    }

    const issue = await prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) {
      return res.status(404).json({ error: "Issue not found" });
    }
    const canEdit =
      issue.userId === req.user.id ||
      issue.assignedToId === req.user.id ||
      ["ENGINEER", "ADMIN"].includes(req.user.role);
    if (!canEdit) {
      return res.status(403).json({ error: "You cannot add photos to this issue" });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "Select at least one image (JPG, PNG, WEBP, GIF, max 5MB each)" });
    }

    const uploaded = [];
    try {
      for (const file of req.files) {
        const stored = await persistImageBuffer({
          buffer: file.buffer,
          mimetype: file.mimetype,
          originalname: file.originalname,
          folder: "civicfix/issues",
        });
        uploaded.push(stored);
      }
    } catch (err) {
      await Promise.all(uploaded.map((u) => removeStoredImage(u)));
      throw err;
    }

    const rows = await prisma.$transaction(
      uploaded.map((u) =>
        prisma.issueImage.create({
          data: { issueId, url: u.url, publicId: u.publicId },
        })
      )
    );

    res.status(201).json({
      images: rows.map((r) => ({ id: r.id, url: r.url })),
    });
  } catch (err) {
    next(err);
  }
}

/** DELETE /api/issues/:id/images/:imageId — owner or staff remove one photo */
export async function removeImage(req, res, next) {
  try {
    const issueId = parseInt(req.params.id, 10);
    const imageId = parseInt(req.params.imageId, 10);
    const image = await prisma.issueImage.findFirst({ where: { id: imageId, issueId } });
    if (!image) return res.status(404).json({ error: "Image not found" });

    const issue = await prisma.issue.findUnique({ where: { id: issueId } });
    const canEdit =
      issue?.userId === req.user.id ||
      issue?.assignedToId === req.user.id ||
      ["ENGINEER", "ADMIN"].includes(req.user.role);
    if (!canEdit) return res.status(403).json({ error: "You cannot remove this image" });

    await removeStoredImage({ url: image.url, publicId: image.publicId });
    await prisma.issueImage.delete({ where: { id: image.id } });
    res.json({ message: "Image removed", id: image.id });
  } catch (err) {
    next(err);
  }
}
