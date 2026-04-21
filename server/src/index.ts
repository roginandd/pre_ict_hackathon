import { createServer } from "node:http";
import { createApp } from "./app/create-app.js";
import { env } from "./app/config/env.js";
import { logger } from "./shared/utils/logger.js";
import { setupVoiceChatWs } from "./features/voice-chat/ws/voiceChat.handler.js";
import { jobService } from "./services/job.service.js";

const app = createApp();
const server = createServer(app);

setupVoiceChatWs(server);

server.listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}`);
  jobService.seedJobPostings().catch((error) => {
    logger.error("Failed to seed job postings", error);
  });
});
