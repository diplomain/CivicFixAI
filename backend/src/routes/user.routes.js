import { Router } from "express";
import { listUsers, createUser, updateUser, uploadAvatar } from "../controllers/user.controller.js";
import { uploadSingleImageMw } from "../controllers/image.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, authorize("ADMIN"), listUsers);
router.post("/", authenticate, authorize("ADMIN"), createUser);
router.put("/:id", authenticate, updateUser);
router.post("/:id/avatar", authenticate, uploadSingleImageMw("avatar"), uploadAvatar);

export default router;
