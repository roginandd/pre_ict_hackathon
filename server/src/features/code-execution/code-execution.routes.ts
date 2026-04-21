import { Router } from "express";
import { z } from "zod";

import { env } from "../../app/config/env.js";
import { requireAuth } from "../../app/middleware/auth.middleware.js";
import { AppError } from "../../shared/errors/app.error.js";

const runCodeSchema = z.object({
  code: z.string().min(1),
  compiler: z.string().min(1),
  input: z.string().optional().default("")
});

export const createCodeExecutionRouter = () => {
  const router = Router();

  router.post("/run-sync", requireAuth, async (req, res, next) => {
    try {
      if (!env.ONLINECOMPILER_API_KEY) {
        throw new AppError(
          503,
          "service_unavailable",
          "OnlineCompiler is not configured on the server"
        );
      }

      const payload = runCodeSchema.parse(req.body ?? {});
      const requestUrl = `${env.ONLINECOMPILER_BASE_URL.replace(/\/+$/, "")}/api/run-code-sync/`;
      const abortController = new AbortController();
      const timeoutId = setTimeout(() => abortController.abort(), 40_000);

      let upstreamResponse: Response;
      try {
        upstreamResponse = await fetch(requestUrl, {
          method: "POST",
          headers: {
            Authorization: env.ONLINECOMPILER_API_KEY,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload),
          signal: abortController.signal
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          throw new AppError(504, "upstream_timeout", "OnlineCompiler request timed out");
        }

        throw new AppError(
          502,
          "upstream_unreachable",
          "Unable to reach OnlineCompiler",
          error instanceof Error ? { message: error.message } : undefined
        );
      } finally {
        clearTimeout(timeoutId);
      }

      const rawResponseBody = await upstreamResponse.text();
      const parsedResponse = safeParseJson(rawResponseBody);

      if (!upstreamResponse.ok) {
        throw new AppError(
          upstreamResponse.status,
          "upstream_error",
          `OnlineCompiler returned status ${upstreamResponse.status}`,
          parsedResponse
        );
      }

      return res.status(200).json(parsedResponse);
    } catch (error) {
      return next(error);
    }
  });

  return router;
};

const safeParseJson = (rawBody: string): unknown => {
  if (!rawBody) {
    return {};
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    return { raw: rawBody };
  }
};
