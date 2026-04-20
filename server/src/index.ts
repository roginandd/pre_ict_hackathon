import { createApp } from "./app/create-app.js";
import { env } from "./app/config/env.js";
import { logger } from "./shared/utils/logger.js";

const app = createApp();

app.listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}`);
});
