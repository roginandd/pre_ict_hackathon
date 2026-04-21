import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import passport from "passport";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sessionMiddleware } from "./config/auth.js";
import { buildApiRouter } from "./routes.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { configurePassport } from "../features/auth/passport.js";
import { AuthService } from "../features/auth/auth.service.js";
import { UsersService } from "../features/users/users.service.js";
import { UsersRepository } from "../features/users/users.repository.js";
import { AiService } from "../features/ai/ai.service.js";
import { setupSwagger } from "./config/swagger.js";
import { StorageService } from "../features/storage/storage.service.js";
import { UploadsRepository } from "../features/uploads/uploads.repository.js";

export const createApp = () => {
  const app = express();
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  const usersRepository = new UsersRepository();
  const uploadsRepository = new UploadsRepository();
  const storageService = new StorageService();
  const authService = new AuthService(usersRepository);
  const usersService = new UsersService(usersRepository, storageService, uploadsRepository, authService);
  const aiService = new AiService(usersService);

  configurePassport(authService);

  app.use(helmet());
  app.use(cors({ origin: true, credentials: true }));
  app.use(morgan("dev"));
  app.use(express.json());
  app.use(sessionMiddleware);
  app.use(passport.initialize());
  app.use(passport.session());

  setupSwagger(app);

  app.use("/api/v1", buildApiRouter({ authService, usersService, aiService }));
  app.use("/uploads", express.static(path.resolve(__dirname, "../../uploads")));
  app.use(errorMiddleware);

  return app;
};
