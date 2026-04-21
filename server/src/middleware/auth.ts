import type { NextFunction, Request, Response } from "express";
import { requireAuth } from "../app/middleware/auth.middleware.js";
import { AuthService } from "../features/auth/auth.service.js";
import { UsersRepository } from "../features/users/users.repository.js";

const authService = new AuthService(new UsersRepository());

const attachLegacyUser = (req: Request, id: string) => {
  (req as Request & { user?: { id: string; uid: string } }).user = { id, uid: id };
};

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  requireAuth(req, res, (err?: unknown) => {
    if (err) {
      next(err);
      return;
    }

    const currentUser = req.user as { id?: string } | undefined;
    if (currentUser?.id) {
      attachLegacyUser(req, currentUser.id);
    }
    next();
  });
};

export const optionalAuthenticate = (req: Request, _res: Response, next: NextFunction) => {
  const currentUser = req.user as { id?: string } | undefined;
  if (currentUser?.id) {
    attachLegacyUser(req, currentUser.id);
    next();
    return;
  }

  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : undefined;

  if (!bearerToken) {
    next();
    return;
  }

  try {
    const identity = authService.verifyAccessToken(bearerToken);
    attachLegacyUser(req, identity.id);
  } catch {
    // Ignore invalid optional auth and continue as anonymous.
  }

  next();
};
