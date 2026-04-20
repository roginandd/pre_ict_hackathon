import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../shared/errors/unauthorized.error.js";
import { env } from "../config/env.js";

export const requireAuth = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  if (req.isAuthenticated?.() && req.user?.id) {
    return next();
  }

  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : undefined;

  if (env.SWAGGER_BEARER_TOKEN && bearerToken === env.SWAGGER_BEARER_TOKEN) {
    req.user = { id: env.SWAGGER_BEARER_USER_ID ?? "swagger-dev-user" };
    return next();
  }

  return next(new UnauthorizedError("Authentication required"));
};
