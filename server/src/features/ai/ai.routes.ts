import { Router } from "express";
import { requireAuth } from "../../app/middleware/auth.middleware.js";
import { AiService } from "./ai.service.js";
import { AiController } from "./ai.controller.js";

export const createAiRouter = (aiService: AiService) => {
  const router = Router();
  const controller = new AiController(aiService);

  router.post("/summarize", requireAuth, async (req, res, next) => {
    try {
      await controller.summarize(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.post("/classify", requireAuth, async (req, res, next) => {
    try {
      await controller.classify(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.get("/role/:jobPostingId", requireAuth, async (req, res, next) => {
    try {
      await controller.getRole(req, res);
    } catch (error) {
      next(error);
    }
  });

  return router;
};
