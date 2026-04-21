// ─────────────────────────────────────────────────────────────
// Resume Routes
// ─────────────────────────────────────────────────────────────
import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { authenticate } from "../middleware/auth.js";
import { resumeController } from "../controllers/resume.controller.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for local file storage
const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "..", "uploads", "resumes"),
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

const router = Router();

// GET /api/v1/resume — Get saved resume data
router.get("/", authenticate, resumeController.getSavedResume);

// PUT /api/v1/resume/save — Save resume data to Firestore
router.put("/save", authenticate, resumeController.saveResume);

// POST /api/v1/resume/upload — Upload a PDF resume file
router.post("/upload", authenticate, upload.single("resume"), resumeController.uploadResume);

// POST /api/v1/resume/generate — Generate resume content via AI
router.post("/generate", authenticate, resumeController.generate);

// POST /api/v1/resume/pdf — Generate PDF from resume data
router.post("/pdf", authenticate, resumeController.downloadPdf);

// POST /api/v1/resume/review — HR agent reviews resume against a job
router.post("/review", authenticate, resumeController.reviewForJob);

// POST /api/v1/resume/extract-profile — Deterministic profile extraction for matching
router.post("/extract-profile", authenticate, resumeController.extractProfile);

export default router;
