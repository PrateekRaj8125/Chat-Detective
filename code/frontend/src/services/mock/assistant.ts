// MOCK ONLY: rule-based answers over the extracted items, standing in for the
// backend's AI assistant.

import { daysUntil, formatDate, relativeDue } from "@/lib/format";
import { CATEGORY_LABEL, type AssistantReply, type Category, type ExtractedItem } from "@/lib/types";

import { detectSubject } from "./extractor";

const CATEGORY_WORDS: [Category, RegExp][] = [
  ["assignment", /\b(assignments?|homework|submission|submit|project|lab record)\b/i],
  ["exam", /\b(exams?|tests?|quiz|quizzes|viva|mid-?sem)\b/i],
  ["event", /\b(events?|workshops?|hackathon|seminar|fest)\b/i],
  ["announcement", /\b(announcements?|notices?|news)\b/i],
];

function when(item: ExtractedItem): string {
  return item.date ? `${formatDate(item.date)} (${relativeDue(item.date).toLowerCase()})` : "no date mentioned";
}

function bullet(item: ExtractedItem): string {
  return `• ${item.title} — ${when(item)}`;
}

function byDate(a: ExtractedItem, b: ExtractedItem): number {
  return (a.date ?? "9999").localeCompare(b.date ?? "9999");
}

export function answerQuestion(question: string, allItems: ExtractedItem[]): AssistantReply {
  const q = question.toLowerCase();
  const subject = detectSubject(question);
  const category = CATEGORY_WORDS.find(([, pattern]) => pattern.test(q))?.[0];
  const pending = allItems.filter((item) => !item.completed).sort(byDate);

  let pool = pending;
  if (subject) pool = pool.filter((item) => item.subject === subject);
  if (category) pool = pool.filter((item) => item.category === category);

  if (/\bwho\b/.test(q) && (subject || category)) {
    const match = pool[0];
    if (!match) return none(subject, category);
    return {
      text: `${match.sender} shared it: “${match.sourceMessage}”`,
      sources: [match],
    };
  }

  if (/next week|this week|coming|upcoming/.test(q)) {
    const soon = pool.filter((item) => item.date && daysUntil(item.date) >= 0 && daysUntil(item.date) <= 7);
    if (soon.length === 0) return { text: "Nothing matching is scheduled in the next 7 days.", sources: [] };
    return {
      text: `Here's what's coming up in the next 7 days:\n${soon.map(bullet).join("\n")}`,
      sources: soon.slice(0, 3),
    };
  }

  if (/miss|announcement|notice/.test(q)) {
    const notices = pending.filter((item) => item.category === "announcement");
    if (notices.length === 0) return { text: "You're all caught up — no unread announcements.", sources: [] };
    return {
      text: `You have ${notices.length} announcement${notices.length === 1 ? "" : "s"} to catch up on:\n${notices.map(bullet).join("\n")}`,
      sources: notices.slice(0, 3),
    };
  }

  if (/summar|today|important/.test(q)) {
    const key = pending.filter((item) => item.priority === "high" || (item.date && daysUntil(item.date) <= 2));
    if (key.length === 0) return { text: "Nothing urgent right now. Enjoy the quiet.", sources: [] };
    return {
      text: `The things that need your attention first:\n${key.map(bullet).join("\n")}`,
      sources: key.slice(0, 3),
    };
  }

  if (subject || category) {
    const match = pool[0];
    if (!match) return none(subject, category);
    const rest = pool.length - 1;
    return {
      text: `${match.title} is ${match.date ? `due ${when(match)}` : "listed without a date"}. ${match.description}${rest > 0 ? `\n\nThere ${rest === 1 ? "is 1 more matching item" : `are ${rest} more matching items`} in Extracted Tasks.` : ""}`,
      sources: [match],
    };
  }

  const words = q.split(/\W+/).filter((word) => word.length > 3);
  const found = pending.filter((item) =>
    words.some((word) => `${item.title} ${item.description}`.toLowerCase().includes(word)),
  );
  if (found.length > 0) {
    return { text: `I found this in your chats:\n${found.slice(0, 4).map(bullet).join("\n")}`, sources: found.slice(0, 3) };
  }

  return {
    text: "I couldn't find that in your analyzed chats. Try asking about a subject, an exam, an assignment or recent announcements.",
    sources: [],
  };
}

function none(subject: string | null, category: Category | undefined): AssistantReply {
  const what = [subject, category ? CATEGORY_LABEL[category].toLowerCase() : null].filter(Boolean).join(" ");
  return { text: `I couldn't find a pending ${what || "item"} in your analyzed chats.`, sources: [] };
}
