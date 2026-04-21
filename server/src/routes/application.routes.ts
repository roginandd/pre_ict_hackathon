// ─────────────────────────────────────────────────────────────
// Application Routes
// POST   /applications            — apply to a job (protected)
// GET    /applications            — list my applications (protected)
// GET    /applications/:id        — get specific application (protected)
// PATCH  /applications/:id/withdraw — withdraw application (protected)
// PATCH  /applications/:id/status — update status (admin)
// ─────────────────────────────────────────────────────────────
import { Router } from "express";
import {
  applyToJob,
  getMyApplications,
  getApplicationById,
  withdrawApplication,
  updateApplicationStatus,
  evaluateApplication,
  applyAndEvaluate,
  previewResume,
} from "../controllers/application.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// All routes require authentication
router.post("/evaluate", authenticate, evaluateApplication);
router.post("/preview-resume", authenticate, previewResume);
router.post("/apply-and-evaluate", authenticate, applyAndEvaluate);
router.post("/", authenticate, applyToJob);
router.get("/", authenticate, getMyApplications);
router.get("/:id", authenticate, getApplicationById);
router.patch("/:id/withdraw", authenticate, withdrawApplication);
router.patch("/:id/status", authenticate, updateApplicationStatus);

export default router;
