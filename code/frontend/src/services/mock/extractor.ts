// MOCK ONLY: keyword-based stand-in for the backend's AI extraction, so the
// upload flow can be previewed without the Spring Boot service.

import type { Category, ExtractedItem, Priority } from "@/lib/types";
import type { ParsedMessage } from "@/lib/whatsapp";

export const SUBJECTS: { name: string; pattern: RegExp }[] = [
  { name: "DBMS", pattern: /\b(dbms|database)\b/i },
  { name: "Java", pattern: /\bjava\b/i },
  { name: "Operating Systems", pattern: /\b(os|operating systems?)\b/i },
  { name: "Computer Networks", pattern: /\b(cn|computer networks?)\b/i },
  { name: "DSA", pattern: /\b(dsa|data structures?)\b/i },
  { name: "Maths", pattern: /\b(maths?|mathematics|calculus)\b/i },
  { name: "Python", pattern: /\bpython\b/i },
  { name: "Machine Learning", pattern: /\b(ml|machine learning)\b/i },
  { name: "Web Tech", pattern: /\b(web tech(nology)?|html|css)\b/i },
  { name: "Physics", pattern: /\bphysics\b/i },
];

export function detectSubject(text: string): string | null {
  return SUBJECTS.find((subject) => subject.pattern.test(text))?.name ?? null;
}

const CATEGORY_PATTERNS: [Category, RegExp][] = [
  // Money and schedule notices are announcements even when they mention an exam.
  ["announcement", /\b(fees?|holiday|suspended|cancelled|canceled|postponed)\b/i],
  ["exam", /\b(exams?|test|quiz|viva|mid-?sem|end-?sem|internals?)\b/i],
  ["assignment", /\b(assignment|submit|submission|homework|lab record|project report)\b/i],
  ["event", /\b(workshop|seminar|hackathon|fest|webinar|guest lecture|orientation|cultural night)\b/i],
  [
    "announcement",
    /\b(notice|announcement|important|attention|holiday|cancelled|canceled|rescheduled|postponed|suspended|mandatory|compulsory|reminder|last date)\b/i,
  ],
];

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MONTH_RE = MONTHS.join("|");
const DAY_MS = 86_400_000;

function atNoon(year: number, month: number, day: number): Date {
  return new Date(year, month, day, 12);
}

/** Finds the date a message refers to, relative to when it was sent. */
export function resolveDate(text: string, sent: Date): Date | null {
  const lower = text.toLowerCase();
  const base = atNoon(sent.getFullYear(), sent.getMonth(), sent.getDate());

  const fromDayMonth = (day: number, month: number, year?: number): Date => {
    let date = atNoon(year ?? base.getFullYear(), month, day);
    // A date well in the past means the message is about next year.
    if (year === undefined && base.getTime() - date.getTime() > 60 * DAY_MS) {
      date = atNoon(base.getFullYear() + 1, month, day);
    }
    return date;
  };

  const dayFirst = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTH_RE})[a-z]*`).exec(lower);
  if (dayFirst) return fromDayMonth(Number(dayFirst[1]), MONTHS.indexOf(dayFirst[2] ?? ""));

  const monthFirst = new RegExp(`\\b(${MONTH_RE})[a-z]*\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`).exec(
    lower,
  );
  if (monthFirst) return fromDayMonth(Number(monthFirst[2]), MONTHS.indexOf(monthFirst[1] ?? ""));

  const numeric = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/.exec(lower);
  if (numeric) {
    const yearText = numeric[3];
    const year = yearText ? (yearText.length === 2 ? 2000 + Number(yearText) : Number(yearText)) : undefined;
    return fromDayMonth(Number(numeric[1]), Number(numeric[2]) - 1, year);
  }

  if (/\b(today|tonight)\b/.test(lower)) return base;
  if (/\b(tomorrow|tmrw)\b/.test(lower)) return new Date(base.getTime() + DAY_MS);

  const weekday = WEEKDAYS.findIndex((name) => new RegExp(`\\b${name}\\b`).test(lower));
  if (weekday !== -1) {
    const ahead = (weekday - base.getDay() + 7) % 7 || 7;
    return new Date(base.getTime() + ahead * DAY_MS);
  }

  const ordinal = /\b(\d{1,2})(?:st|nd|rd|th)\b/.exec(lower);
  if (ordinal) {
    const day = Number(ordinal[1]);
    const thisMonth = atNoon(base.getFullYear(), base.getMonth(), day);
    return thisMonth >= base ? thisMonth : atNoon(base.getFullYear(), base.getMonth() + 1, day);
  }

  return null;
}

function priorityFor(text: string, date: Date | null, now: Date): Priority {
  const urgent = /\b(urgent|important|mandatory|compulsory|strictly|will not be)\b/i.test(text);
  if (!date) return urgent ? "medium" : "low";
  const days = Math.round((date.getTime() - now.getTime()) / DAY_MS);
  if (urgent || days <= 3) return "high";
  return days <= 7 ? "medium" : "low";
}

function firstSentence(text: string, max: number): string {
  const sentence = (text.split(/[.!\n]/)[0] ?? text).trim();
  return sentence.length > max ? `${sentence.slice(0, max - 1).trimEnd()}…` : sentence;
}

function titleFor(category: Category, subject: string | null, text: string): string {
  if (category === "assignment") {
    const number = /assignment\s*(?:no\.?\s*)?#?(\d+)/i.exec(text)?.[1];
    const kind = /lab record/i.test(text)
      ? "Lab Record"
      : /project/i.test(text)
        ? "Project"
        : "Assignment";
    return [subject, kind, number].filter(Boolean).join(" ");
  }
  if (category === "exam") {
    const kind = /quiz/i.test(text)
      ? "Quiz"
      : /viva/i.test(text)
        ? "Viva"
        : /mid-?sem/i.test(text)
          ? "Mid-Sem Exam"
          : /end-?sem/i.test(text)
            ? "End-Sem Exam"
            : /test/i.test(text)
              ? "Test"
              : "Exam";
    return [subject, kind].filter(Boolean).join(" ");
  }
  return firstSentence(text, 64);
}

export type ExtractedDraft = Omit<ExtractedItem, "id" | "chatId">;

export function extractItems(messages: ParsedMessage[], now: Date = new Date()): ExtractedDraft[] {
  const drafts: ExtractedDraft[] = [];
  const seen = new Set<string>();

  for (const message of messages) {
    const text = message.text.trim();
    // Short replies and questions are chatter, not information.
    if (text.length < 28 || text.endsWith("?")) continue;

    const category = CATEGORY_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0];
    if (!category) continue;

    const date = resolveDate(text, message.date);
    if (!date && category !== "announcement") continue;

    const subject = detectSubject(text);
    const title = titleFor(category, subject, text);
    const key = `${category}|${title}|${date?.toDateString() ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);

    drafts.push({
      category,
      title,
      description: text.length > 180 ? `${text.slice(0, 179).trimEnd()}…` : text,
      date: date ? date.toISOString() : null,
      subject,
      sender: message.sender,
      sourceMessage: text,
      priority: priorityFor(text, date, now),
      completed: false,
    });
  }

  return drafts;
}
