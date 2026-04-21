import { Router } from "express";
import { generateFinalDecision } from "../controllers/hiring.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/final-decision", authenticate, generateFinalDecision);

export default router;
