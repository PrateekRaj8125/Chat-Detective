export type Category = "assignment" | "exam" | "event" | "announcement";
export type Priority = "high" | "medium" | "low";

export interface ExtractedItem {
  id: string;
  chatId: string;
  category: Category;
  title: string;
  description: string;
  /** ISO date of the deadline or event, null when the message names none. */
  date: string | null;
  subject: string | null;
  sender: string;
  sourceMessage: string;
  priority: Priority;
  completed: boolean;
}

export interface ChatAnalysis {
  id: string;
  groupName: string;
  fileName: string;
  uploadedAt: string;
  lastAnalyzedAt: string;
  messageCount: number;
  itemCount: number;
}

export interface ActivityEntry {
  id: string;
  kind: "analyzed" | "extracted" | "completed";
  title: string;
  detail: string;
  at: string;
}

export interface AnalysisResult {
  chat: ChatAnalysis;
  items: ExtractedItem[];
  /** Which engine produced the items: "ai" (Claude) or "rules" (built-in fallback). */
  engine: "ai" | "rules";
}

export interface AssistantReply {
  text: string;
  sources: ExtractedItem[];
}

export type ExtractedDraft = Omit<ExtractedItem, "id" | "chatId">;

export interface ParsedMessage {
  date: Date;
  sender: string;
  text: string;
}

export const CATEGORY_LABEL: Record<Category, string> = {
  assignment: "Assignment",
  exam: "Exam",
  event: "Event",
  announcement: "Announcement",
};
