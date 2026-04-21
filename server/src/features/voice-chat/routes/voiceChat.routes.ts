import { Router } from "express";
import { voiceChatController } from "../controllers/voiceChat.controller.js";

const router = Router();

router.get("/status", voiceChatController.getStatus);
router.get("/sessions", voiceChatController.getSessions);
router.get("/job-postings", voiceChatController.getJobPostings);
router.get("/job-postings/:id", voiceChatController.getJobPosting);
router.get("/interviews/:id", voiceChatController.getInterviewRecord);

export default router;
