import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../shared/errors/unauthorized.error.js";

export const requireAuth = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  if (!req.isAuthenticated?.() || !req.user || !req.user.id) {
    return next(new UnauthorizedError("Authentication required"));
  }

  next();
};
