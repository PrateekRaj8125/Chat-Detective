import type { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";

import { answerQuestion } from "./assistant.js";
import { askWithAI, aiEnabled, extractWithAI } from "./ai.js";
import { toActivity, toChat, toItem } from "./db.js";
import { extractItems } from "./extractor.js";
import {
  CATEGORY_LABEL,
  type ActivityEntry,
  type AnalysisResult,
  type AssistantReply,
  type ChatAnalysis,
  type ExtractedDraft,
  type ExtractedItem,
} from "./types.js";
import { parseWhatsAppChat } from "./whatsapp.js";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function groupNameFrom(fileName: string): string {
  const name = fileName
    .replace(/\.txt$/i, "")
    .replace(/^whatsapp chat (with|-)\s*/i, "")
    .replace(/^_chat$/i, "")
    .trim();
  return name || "Untitled group";
}

export class ChatService {
  constructor(private readonly db: DatabaseSync) {}

  private log(kind: ActivityEntry["kind"], title: string, detail: string): void {
    this.db
      .prepare("INSERT INTO activity (id, kind, title, detail, at) VALUES (?, ?, ?, ?, ?)")
      .run(randomUUID(), kind, title, detail, new Date().toISOString());
  }

  getItems(): ExtractedItem[] {
    // Newest analysis first, then by date so the soonest deadline leads within a chat.
    return this.db
      .prepare(
        `SELECT i.* FROM items i JOIN chats c ON c.id = i.chat_id
         ORDER BY c.last_analyzed_at DESC, i.date IS NULL, i.date ASC, i.rowid ASC`,
      )
      .all()
      .map((row) => toItem(row as never));
  }

  getChats(): ChatAnalysis[] {
    return this.db
      .prepare(
        `SELECT c.*, (SELECT COUNT(*) FROM items WHERE chat_id = c.id) AS item_count
         FROM chats c ORDER BY c.last_analyzed_at DESC`,
      )
      .all()
      .map((row) => toChat(row as never));
  }

  getActivity(limit = 8): ActivityEntry[] {
    return this.db
      .prepare("SELECT * FROM activity ORDER BY at DESC, rowid DESC LIMIT ?")
      .all(limit)
      .map((row) => toActivity(row as never));
  }

  setItemCompleted(id: string, completed: boolean): ExtractedItem {
    const result = this.db.prepare("UPDATE items SET completed = ? WHERE id = ?").run(completed ? 1 : 0, id);
    if (result.changes === 0) throw new HttpError(404, "That item no longer exists.");
    const item = toItem(this.db.prepare("SELECT * FROM items WHERE id = ?").get(id) as never);
    if (completed) this.log("completed", item.title, "Marked as completed");
    return item;
  }

  deleteChat(id: string): void {
    const result = this.db.prepare("DELETE FROM chats WHERE id = ?").run(id);
    if (result.changes === 0) throw new HttpError(404, "That chat no longer exists.");
  }

  reset(): void {
    this.db.exec("DELETE FROM items; DELETE FROM chats; DELETE FROM activity;");
  }

  async analyzeChat(input: { fileName: string; text: string }, now = new Date()): Promise<AnalysisResult> {
    const messages = parseWhatsAppChat(input.text);
    if (messages.length === 0) throw new HttpError(422, "No WhatsApp messages were found in this file.");

    let drafts: ExtractedDraft[];
    let engine: AnalysisResult["engine"] = "rules";
    if (aiEnabled()) {
      try {
        drafts = await extractWithAI(messages, now);
        engine = "ai";
      } catch (error) {
        console.error("[ai] extraction failed, using rule-based fallback:", error);
        drafts = extractItems(messages, now);
      }
    } else {
      drafts = extractItems(messages, now);
    }

    const stamp = now.toISOString();
    const chat: ChatAnalysis = {
      id: randomUUID(),
      groupName: groupNameFrom(input.fileName),
      fileName: input.fileName,
      uploadedAt: stamp,
      lastAnalyzedAt: stamp,
      messageCount: messages.length,
      itemCount: drafts.length,
    };
    const items: ExtractedItem[] = drafts.map((draft) => ({ ...draft, id: randomUUID(), chatId: chat.id }));

    const insertChat = this.db.prepare(
      "INSERT INTO chats (id, group_name, file_name, uploaded_at, last_analyzed_at, message_count) VALUES (?, ?, ?, ?, ?, ?)",
    );
    const insertItem = this.db.prepare(
      `INSERT INTO items (id, chat_id, category, title, description, date, subject, sender, source_message, priority, completed)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    );
    this.db.exec("BEGIN");
    try {
      insertChat.run(chat.id, chat.groupName, chat.fileName, chat.uploadedAt, chat.lastAnalyzedAt, chat.messageCount);
      for (const item of items) {
        insertItem.run(
          item.id, item.chatId, item.category, item.title, item.description, item.date,
          item.subject, item.sender, item.sourceMessage, item.priority,
        );
      }
      for (const item of items.slice(0, 2).reverse()) {
        this.log("extracted", item.title, `${CATEGORY_LABEL[item.category]} · from ${item.sender}`);
      }
      this.log(
        "analyzed",
        chat.groupName,
        `${messages.length.toLocaleString("en-IN")} messages analyzed · ${items.length} item${items.length === 1 ? "" : "s"} found`,
      );
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }

    return { chat, items, engine };
  }

  async askAssistant(question: string, now = new Date()): Promise<AssistantReply> {
    const items = this.getItems();
    if (aiEnabled() && items.length > 0) {
      try {
        return await askWithAI(question, items, now);
      } catch (error) {
        console.error("[ai] assistant failed, using rule-based fallback:", error);
      }
    }
    return answerQuestion(question, items);
  }
}
