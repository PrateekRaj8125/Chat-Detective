// `npm run seed` — loads the sample class chat so the dashboard isn't empty.
import { config } from "./config.js";
import { openDatabase } from "./db.js";
import { buildSampleChat, SAMPLE_CHAT_FILE_NAME } from "./sample-chat.js";
import { ChatService } from "./service.js";

const service = new ChatService(openDatabase(config.databasePath));
const result = await service.analyzeChat({ fileName: SAMPLE_CHAT_FILE_NAME, text: buildSampleChat(new Date()) });
console.log(`Seeded "${result.chat.groupName}": ${result.items.length} items (${result.engine}).`);
