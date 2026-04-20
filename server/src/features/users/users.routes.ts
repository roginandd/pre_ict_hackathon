import { Router } from "express";
import { requireAuth } from "../../app/middleware/auth.middleware.js";
import { UsersController } from "./users.controller.js";
import { UsersService } from "./users.service.js";

export const createUsersRouter = (usersService: UsersService) => {
  const router = Router();
  const controller = new UsersController(usersService);

  router.get("/me", requireAuth, async (req, res, next) => {
    try {
      await controller.getMe(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.patch("/me", requireAuth, async (req, res, next) => {
    try {
      await controller.updateMe(req, res);
    } catch (error) {
      next(error);
    }
  });

  return router;
};
