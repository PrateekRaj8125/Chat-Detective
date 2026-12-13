// MOCK ONLY: an in-memory stand-in for the Spring Boot backend. Nothing here is
// saved; a page reload restores the sample data. Used solely via chat-service.ts.

import { parseWhatsAppChat } from "@/lib/whatsapp";
import {
  CATEGORY_LABEL,
  type ActivityEntry,
  type AnalysisResult,
  type AssistantReply,
  type ChatAnalysis,
  type ExtractedItem,
} from "@/lib/types";

import { answerQuestion } from "./assistant";
import { extractItems } from "./extractor";
import { buildSampleChat, SAMPLE_CHAT_FILE_NAME } from "./sample-chat";
import { buildSampleData, type MockState } from "./sample-data";

let state: MockState | undefined;
let sequence = 0;

function db(): MockState {
  state ??= buildSampleData(new Date());
  return state;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nextId(prefix: string): string {
  sequence += 1;
  return `${prefix}-new-${sequence}`;
}

function groupNameFrom(fileName: string): string {
  const name = fileName
    .replace(/\.txt$/i, "")
    .replace(/^whatsapp chat (with|-)\s*/i, "")
    .replace(/^_chat$/i, "")
    .trim();
  return name || "Untitled group";
}

function log(entry: Omit<ActivityEntry, "id" | "at">): void {
  db().activity.unshift({ ...entry, id: nextId("a"), at: new Date().toISOString() });
}

export const mockBackend = {
  async getItems(): Promise<ExtractedItem[]> {
    await delay(450);
    return db().items.map((item) => ({ ...item }));
  },

  async getChats(): Promise<ChatAnalysis[]> {
    await delay(450);
    const { chats, items } = db();
    return chats
      .map((chat) => ({ ...chat, itemCount: items.filter((item) => item.chatId === chat.id).length }))
      .sort((a, b) => b.lastAnalyzedAt.localeCompare(a.lastAnalyzedAt));
  },

  async getActivity(): Promise<ActivityEntry[]> {
    await delay(450);
    return db().activity.slice(0, 8).map((entry) => ({ ...entry }));
  },

  async setItemCompleted(id: string, completed: boolean): Promise<ExtractedItem> {
    await delay(200);
    const item = db().items.find((candidate) => candidate.id === id);
    if (!item) throw new Error("That item no longer exists.");
    item.completed = completed;
    if (completed) log({ kind: "completed", title: item.title, detail: "Marked as completed" });
    return { ...item };
  },

  async analyzeChat(input: { fileName: string; text: string }): Promise<AnalysisResult> {
    await delay(2600);
    const messages = parseWhatsAppChat(input.text);
    if (messages.length === 0) {
      throw new Error("No WhatsApp messages were found in this file.");
    }

    const now = new Date();
    const chat: ChatAnalysis = {
      id: nextId("chat"),
      groupName: groupNameFrom(input.fileName),
      fileName: input.fileName,
      uploadedAt: now.toISOString(),
      lastAnalyzedAt: now.toISOString(),
      messageCount: messages.length,
      itemCount: 0,
    };
    const items = extractItems(messages, now).map((draft) => ({
      ...draft,
      id: nextId("i"),
      chatId: chat.id,
    }));
    chat.itemCount = items.length;

    db().chats.unshift(chat);
    db().items.unshift(...items);
    for (const item of items.slice(0, 2).reverse()) {
      log({
        kind: "extracted",
        title: item.title,
        detail: `${CATEGORY_LABEL[item.category]} · from ${item.sender}`,
      });
    }
    log({
      kind: "analyzed",
      title: chat.groupName,
      detail: `${messages.length.toLocaleString("en-IN")} messages analyzed · ${items.length} item${items.length === 1 ? "" : "s"} found`,
    });

    return { chat: { ...chat }, items: items.map((item) => ({ ...item })) };
  },

  async askAssistant(question: string): Promise<AssistantReply> {
    await delay(900);
    return answerQuestion(question, db().items);
  },

  getSampleChat(): { fileName: string; text: string } {
    return { fileName: SAMPLE_CHAT_FILE_NAME, text: buildSampleChat(new Date()) };
  },

  async reset(): Promise<void> {
    await delay(200);
    state = undefined;
  },
};
