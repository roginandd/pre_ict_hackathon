import { logger as baseLogger } from "../shared/utils/logger.js";

export const logger = {
  ...baseLogger,
  success: (message: string, payload?: unknown) => baseLogger.info(message, payload),
  debug: (message: string, payload?: unknown) => baseLogger.info(message, payload)
};
