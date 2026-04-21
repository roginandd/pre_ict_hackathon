import { Router } from "express";
import passport from "passport";
import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { requireAuth } from "../../app/middleware/auth.middleware.js";

export const createAuthRouter = (authService: AuthService) => {
  const router = Router();
  const controller = new AuthController(authService);

  router.get("/login", passport.authenticate("google"));

  router.get("/google", passport.authenticate("google"));

  router.get(
    "/google/callback",
    passport.authenticate("google", {
      failureRedirect: "/api/v1/auth/me?error=oauth_failed"
    }),
    async (req, res, next) => {
      try {
        await controller.googleCallback(req, res);
      } catch (error) {
        next(error);
      }
    }
  );

  router.post("/logout", async (req, res, next) => {
    try {
      await controller.logout(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.get("/me", requireAuth, async (req, res, next) => {
    try {
      await controller.me(req, res);
    } catch (error) {
      next(error);
    }
  });

  return router;
};
