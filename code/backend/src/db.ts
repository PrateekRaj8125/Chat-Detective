import { createRequire } from "node:module";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

import type { ActivityEntry, ChatAnalysis, ExtractedItem } from "./types.js";

// Loaded via require so test tooling doesn't try to bundle the built-in module.
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as typeof import("node:sqlite");

export function openDatabase(path: string): DatabaseSyncType {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      group_name TEXT NOT NULL,
      file_name TEXT NOT NULL,
      uploaded_at TEXT NOT NULL,
      last_analyzed_at TEXT NOT NULL,
      message_count INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      date TEXT,
      subject TEXT,
      sender TEXT NOT NULL,
      source_message TEXT NOT NULL,
      priority TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS items_chat ON items(chat_id);
    CREATE TABLE IF NOT EXISTS activity (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      at TEXT NOT NULL
    );
  `);
  return db;
}

interface ItemRow {
  id: string;
  chat_id: string;
  category: ExtractedItem["category"];
  title: string;
  description: string;
  date: string | null;
  subject: string | null;
  sender: string;
  source_message: string;
  priority: ExtractedItem["priority"];
  completed: number;
}

export function toItem(row: ItemRow): ExtractedItem {
  return {
    id: row.id,
    chatId: row.chat_id,
    category: row.category,
    title: row.title,
    description: row.description,
    date: row.date,
    subject: row.subject,
    sender: row.sender,
    sourceMessage: row.source_message,
    priority: row.priority,
    completed: row.completed === 1,
  };
}

export function toChat(row: {
  id: string;
  group_name: string;
  file_name: string;
  uploaded_at: string;
  last_analyzed_at: string;
  message_count: number;
  item_count: number;
}): ChatAnalysis {
  return {
    id: row.id,
    groupName: row.group_name,
    fileName: row.file_name,
    uploadedAt: row.uploaded_at,
    lastAnalyzedAt: row.last_analyzed_at,
    messageCount: row.message_count,
    itemCount: row.item_count,
  };
}

export function toActivity(row: ActivityEntry): ActivityEntry {
  return { id: row.id, kind: row.kind, title: row.title, detail: row.detail, at: row.at };
}
