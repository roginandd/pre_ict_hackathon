import { Router } from "express";
import { createHealthRouter } from "../features/health/health.routes.js";
import { createAuthRouter } from "../features/auth/auth.routes.js";
import { createUsersRouter } from "../features/users/users.routes.js";
import { createAiRouter } from "../features/ai/ai.routes.js";
import type { AuthService } from "../features/auth/auth.service.js";
import type { UsersService } from "../features/users/users.service.js";
import type { AiService } from "../features/ai/ai.service.js";
import { NotFoundError } from "../shared/errors/not-found.error.js";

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
  
  router.use(() => {
    throw new NotFoundError("Route not found");
  });

  return router;
};
