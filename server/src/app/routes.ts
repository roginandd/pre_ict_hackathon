import { Router } from "express";
import { createHealthRouter } from "../features/health/health.routes.js";
import { createAuthRouter } from "../features/auth/auth.routes.js";
import { createUsersRouter } from "../features/users/users.routes.js";
import { createAiRouter } from "../features/ai/ai.routes.js";
import { createCodeExecutionRouter } from "../features/code-execution/code-execution.routes.js";
import type { AuthService } from "../features/auth/auth.service.js";
import type { UsersService } from "../features/users/users.service.js";
import type { AiService } from "../features/ai/ai.service.js";
import { NotFoundError } from "../shared/errors/not-found.error.js";
import jobsRouter from "../routes/job.routes.js";
import applicationsRouter from "../routes/application.routes.js";
import resumeRouter from "../routes/resume.routes.js";
import hiringRouter from "../routes/hiring.routes.js";
import voiceChatRouter from "../features/voice-chat/routes/voiceChat.routes.js";

type RouteDeps = {
  authService: AuthService;
  usersService: UsersService;
  aiService: AiService;
};

export const buildApiRouter = ({ authService, usersService, aiService }: RouteDeps): Router => {
  const router = Router();

  router.use("/health", createHealthRouter());
  router.use("/auth", createAuthRouter(authService));
  router.use("/users", createUsersRouter(usersService));
  router.use("/ai", createAiRouter(aiService));
  router.use("/code", createCodeExecutionRouter());
  router.use("/jobs", jobsRouter);
  router.use("/applications", applicationsRouter);
  router.use("/resume", resumeRouter);
  router.use("/hiring", hiringRouter);
  router.use("/voice-chat", voiceChatRouter);
  
  router.use(() => {
    throw new NotFoundError("Route not found");
  });

  return router;
};
