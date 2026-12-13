// Service layer: the only module the UI uses to read or change data.
//
// When VITE_API_BASE_URL is set, every function calls the Chat Detective backend
// (see /backend). When it is not set, the app falls back to the in-memory sample
// data in ./mock so the UI still works on its own.

import type {
  ActivityEntry,
  AnalysisResult,
  AssistantReply,
  ChatAnalysis,
  ExtractedItem,
} from "@/lib/types";

import { apiFetch, API_BASE_URL } from "./http";
import { mockBackend } from "./mock/mock-backend";

/** False while the functions below run on sample data (no backend URL configured). */
export const BACKEND_CONNECTED = API_BASE_URL !== null;

export const chatService = {
  getItems: (): Promise<ExtractedItem[]> =>
    BACKEND_CONNECTED ? apiFetch("/api/items") : mockBackend.getItems(),

  getChats: (): Promise<ChatAnalysis[]> =>
    BACKEND_CONNECTED ? apiFetch("/api/chats") : mockBackend.getChats(),

  getActivity: (): Promise<ActivityEntry[]> =>
    BACKEND_CONNECTED ? apiFetch("/api/activity") : mockBackend.getActivity(),

  setItemCompleted: (id: string, completed: boolean): Promise<ExtractedItem> =>
    BACKEND_CONNECTED
      ? apiFetch(`/api/items/${encodeURIComponent(id)}`, {
          method: "PATCH",
          body: JSON.stringify({ completed }),
        })
      : mockBackend.setItemCompleted(id, completed),

  analyzeChat: (input: { fileName: string; text: string }): Promise<AnalysisResult> =>
    BACKEND_CONNECTED
      ? apiFetch("/api/chats/analyze", { method: "POST", body: JSON.stringify(input) })
      : mockBackend.analyzeChat(input),

  askAssistant: (question: string): Promise<AssistantReply> =>
    BACKEND_CONNECTED
      ? apiFetch("/api/assistant", { method: "POST", body: JSON.stringify({ question }) })
      : mockBackend.askAssistant(question),

  /** Sample-data helpers: the sample chat text is generated in the browser either way. */
  getSampleChat: (): { fileName: string; text: string } => mockBackend.getSampleChat(),
  resetSampleData: (): Promise<void> => mockBackend.reset(),
};
