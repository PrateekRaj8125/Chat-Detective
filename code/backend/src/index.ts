import { createApp } from "./app.js";
import { config } from "./config.js";
import { openDatabase } from "./db.js";
import { ChatService } from "./service.js";

const service = new ChatService(openDatabase(config.databasePath));

createApp(service).listen(config.port, () => {
  console.log(`Chat Detective API  → http://localhost:${config.port}`);
  console.log(
    config.anthropicApiKey
      ? `AI extraction      → Claude (${config.anthropicModel})`
      : "AI extraction      → OFF (rule-based). Set ANTHROPIC_API_KEY in backend/.env to enable Claude.",
  );
});
