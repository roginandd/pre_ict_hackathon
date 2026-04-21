// ─────────────────────────────────────────────────────────────
// Job Routes
// GET  /jobs                 — public (list all job postings)
// GET  /jobs/recommendations — protected (AI-powered recommendations)
// POST /jobs/seed            — dev-only (seed sample job data)
// ─────────────────────────────────────────────────────────────
import { Router } from "express";
import {
  getAllJobs,
  getJobById,
  getRecommendations,
  seedJobs,
  reseedJobs,
  saveJob,
  unsaveJob,
  getSavedJobs,
  getJobFilters,
  getMatches,
  getLearningRecommendations,
  assessOpportunity,
} from "../controllers/job.controller.js";
import { authenticate, optionalAuthenticate } from "../middleware/auth.js";

const router = Router();

// Public
router.get("/", getAllJobs);

// Protected — dynamic categories orchestrated by AI, tailored to user skills
router.get("/filters", authenticate, getJobFilters);

// Protected — requires authenticated user with skills
router.get("/recommendations", authenticate, getRecommendations);
router.get("/matches", authenticate, getMatches);
router.post("/learning-recommendations", authenticate, getLearningRecommendations);
router.post("/assess-opportunity", authenticate, assessOpportunity);

// Protected — get user's saved jobs
router.get("/saved", authenticate, getSavedJobs);

// Dev-only — seeds the database with sample job postings
router.post("/seed", seedJobs);

// Dev-only — force re-seeds (deletes existing + re-creates)
router.post("/reseed", reseedJobs);

// Protected — save/unsave a job
router.post("/:id/save", authenticate, saveJob);
router.delete("/:id/save", authenticate, unsaveJob);

// Public (with optional auth for hasApplied check)
router.get("/:id", optionalAuthenticate, getJobById);

export default router;
