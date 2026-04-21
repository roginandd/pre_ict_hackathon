import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../shared/errors/unauthorized.error.js";
import { env } from "../config/env.js";
import { AuthService } from "../../features/auth/auth.service.js";
import { UsersRepository } from "../../features/users/users.repository.js";

const authService = new AuthService(new UsersRepository());

const attachAuthenticatedUser = (req: Request) => {
  if (req.user?.id) {
    return true;
  }

  if (req.isAuthenticated?.() && req.user?.id) {
    return true;
  }

  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : undefined;

  if (env.SWAGGER_BEARER_TOKEN && bearerToken === env.SWAGGER_BEARER_TOKEN) {
    req.user = { id: env.SWAGGER_BEARER_USER_ID ?? "swagger-dev-user" };
    return true;
  }

  if (!bearerToken) {
    return false;
  }

  const identity = authService.verifyAccessToken(bearerToken);
  req.user = { id: identity.id };
  return true;
};

export const requireAuth = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  if (attachAuthenticatedUser(req)) {
    return next();
  }

  return next(new UnauthorizedError("Authentication required"));
};

export const optionalAuth = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    attachAuthenticatedUser(req);
    return next();
  } catch (error) {
    return next(error);
  }
};
