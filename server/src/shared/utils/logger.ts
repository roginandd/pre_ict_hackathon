type LogLevel = "info" | "warn" | "error";

const write = (level: LogLevel, message: string, payload?: unknown) => {
  const now = new Date().toISOString();
  const prefix = `[${now}] [${level.toUpperCase()}]`;
  if (payload === undefined) {
    console.log(prefix, message);
    return;
  }
  console.log(prefix, message, payload);
};

export const logger = {
  info: (message: string, payload?: unknown) => write("info", message, payload),
  warn: (message: string, payload?: unknown) => write("warn", message, payload),
  error: (message: string, payload?: unknown) => write("error", message, payload)
};
