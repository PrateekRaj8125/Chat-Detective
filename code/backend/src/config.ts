import "dotenv/config";

export const config = {
  port: Number(process.env.PORT ?? 4000),
  databasePath: process.env.DATABASE_PATH ?? "./data/chat-detective.db",
  corsOrigins: (process.env.CORS_ORIGIN ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  anthropicApiKey: process.env.ANTHROPIC_API_KEY?.trim() || null,
  anthropicModel: process.env.ANTHROPIC_MODEL?.trim() || "claude-sonnet-5-5",
  aiMaxChunks: Number(process.env.AI_MAX_CHUNKS ?? 12),
};
