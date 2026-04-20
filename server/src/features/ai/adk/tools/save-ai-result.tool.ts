import { logger } from "../../../../shared/utils/logger.js";

export const saveAiResultTool = async (payload: {
  userId: string;
  kind: "summary" | "classification";
  input: string;
  output: string;
}) => {
  logger.info("AI result stored", payload);
};
