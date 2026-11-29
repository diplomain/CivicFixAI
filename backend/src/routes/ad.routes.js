import { Router } from "express";
import {
  listCitizenAds,
  listAllAds,
  createAd,
  updateAd,
  toggleAd,
  deleteAd,
  uploadAdThumbnail,
} from "../controllers/ad.controller.js";
import { uploadSingleImageMw } from "../controllers/image.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

// Strictly Citizen-only feed for active advertisements
router.get("/citizen", authenticate, authorize("USER"), listCitizenAds);

// Admin-only advertisement management endpoints
router.get("/", authenticate, authorize("ADMIN"), listAllAds);
router.post("/", authenticate, authorize("ADMIN"), createAd);
router.post("/upload-thumbnail", authenticate, authorize("ADMIN"), uploadSingleImageMw("thumbnail"), uploadAdThumbnail);
router.put("/:id", authenticate, authorize("ADMIN"), updateAd);
router.patch("/:id/toggle", authenticate, authorize("ADMIN"), toggleAd);
router.delete("/:id", authenticate, authorize("ADMIN"), deleteAd);

export default router;
