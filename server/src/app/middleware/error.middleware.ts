import { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import { ZodError } from "zod";
import { AppError } from "../../shared/errors/app.error.js";
import { logger } from "../../shared/utils/logger.js";

type RequestParseError = SyntaxError & {
  status?: number;
  statusCode?: number;
  type?: string;
  body?: unknown;
};

export const errorMiddleware = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (isRequestParseError(err)) {
    return res.status(err.statusCode ?? err.status ?? 400).json({
      error: {
        code: "invalid_json",
        message: "Request body contains invalid JSON"
      }
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "validation_error",
        message: "Request validation failed",
        details: err.issues
      }
    });
  }

  if (err instanceof MulterError) {
    return res.status(400).json({
      error: {
        code: "upload_error",
        message: err.message
      }
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details
      }
    });
  }

  logger.error("Unhandled error", err);

  return res.status(500).json({
    error: {
      code: "internal_error",
      message: "Unexpected server error"
    }
  });
};

const isRequestParseError = (err: unknown): err is RequestParseError => {
  return (
    err instanceof SyntaxError &&
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as RequestParseError).type === "entity.parse.failed"
  );
};
