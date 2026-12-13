// MOCK ONLY: realistic sample data for previewing the UI without the backend.
// Dates are generated around "now" so deadlines always look current.

import type { ActivityEntry, ChatAnalysis, ExtractedItem } from "@/lib/types";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

export interface MockState {
  chats: ChatAnalysis[];
  items: ExtractedItem[];
  activity: ActivityEntry[];
}

export function buildSampleData(now: Date): MockState {
  const inDays = (days: number) => {
    const d = new Date(now.getTime() + days * DAY_MS);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).toISOString();
  };
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * HOUR_MS).toISOString();

  const chats: ChatAnalysis[] = [
    { id: "chat-cse", groupName: "CSE 3rd Year – Section B", fileName: "WhatsApp Chat with CSE 3rd Year - Section B.txt", uploadedAt: hoursAgo(30), lastAnalyzedAt: hoursAgo(2), messageCount: 1284, itemCount: 0 },
    { id: "chat-dbms", groupName: "DBMS Lab Group", fileName: "WhatsApp Chat with DBMS Lab Group.txt", uploadedAt: hoursAgo(74), lastAnalyzedAt: hoursAgo(26), messageCount: 412, itemCount: 0 },
    { id: "chat-club", groupName: "Coding Club 2026", fileName: "WhatsApp Chat with Coding Club 2026.txt", uploadedAt: hoursAgo(120), lastAnalyzedAt: hoursAgo(51), messageCount: 967, itemCount: 0 },
    { id: "chat-hostel", groupName: "Hostel Block C", fileName: "WhatsApp Chat with Hostel Block C.txt", uploadedAt: hoursAgo(190), lastAnalyzedAt: hoursAgo(96), messageCount: 653, itemCount: 0 },
  ];

  const item = (
    id: string,
    chatId: string,
    category: ExtractedItem["category"],
    title: string,
    subject: string | null,
    days: number | null,
    priority: ExtractedItem["priority"],
    sender: string,
    description: string,
    sourceMessage: string,
    completed = false,
  ): ExtractedItem => ({
    id,
    chatId,
    category,
    title,
    subject,
    date: days === null ? null : inDays(days),
    priority,
    sender,
    description,
    sourceMessage,
    completed,
  });

  const items: ExtractedItem[] = [
    item("i1", "chat-cse", "assignment", "DBMS Assignment 3 – Normalization", "DBMS", 2, "high", "Prof. Anita Rao", "Normalize the given schemas up to BCNF and upload a typed PDF on the portal.", "Submit DBMS Assignment 3 (normalization up to BCNF) on the portal by 11:59 PM. Late submissions will not be graded."),
    item("i2", "chat-cse", "exam", "Operating Systems Mid-Sem", "Operating Systems", 6, "high", "Rahul (CR)", "Mid-semester exam at 10 AM in Room 204. Syllabus covers Units 1 to 3.", "OS mid-sem is at 10 AM in Room 204. Syllabus is Units 1 to 3, full."),
    item("i3", "chat-cse", "assignment", "Java Mini Project – Library System", "Java", 9, "medium", "Sneha Kulkarni", "Library management mini project in groups of three. Sneha shared the assignment PDF.", "Sharing the Java assignment PDF. Mini project on a library management system, groups of 3."),
    item("i4", "chat-cse", "exam", "Computer Networks Quiz 2", "Computer Networks", 3, "medium", "Prof. Mehta", "Quiz in the first hour covering the transport layer: MCQs and two short answers.", "CN Quiz 2 will be conducted in the first hour. It covers the transport layer."),
    item("i5", "chat-cse", "announcement", "Classes suspended for sports day", null, 4, "medium", "Dept. Office", "No classes on university sports day. Missed labs will be rescheduled.", "Notice: all classes are suspended for the university sports day. Labs will be rescheduled."),
    item("i6", "chat-cse", "assignment", "DSA Problem Set 5", "DSA", -1, "low", "Prof. Anita Rao", "Ten problems on heaps and hashing, submitted through the coding portal.", "Problem Set 5 is live on the portal. Heaps and hashing, 10 problems.", true),
    item("i7", "chat-dbms", "assignment", "DBMS Lab Record submission", "DBMS", 5, "medium", "Lab Assistant Kiran", "Submit the completed lab record with index signatures for experiments 1 to 8.", "DBMS lab record submission this week. Records without index signatures will be returned."),
    item("i8", "chat-dbms", "exam", "DBMS Lab Viva", "DBMS", 11, "low", "Lab Assistant Kiran", "Individual viva on SQL joins, triggers and PL/SQL, in roll-number order.", "Viva will be in roll number order. Prepare joins, triggers and PL/SQL."),
    item("i9", "chat-club", "event", "Workshop: Intro to Docker", null, 1, "high", "Arjun Nair", "Hands-on Docker session at 4 PM in Lab 3. Bring a laptop with Docker Desktop installed.", "Coding Club is hosting a Docker workshop at 4 PM in Lab 3. Bring your laptops."),
    item("i10", "chat-club", "event", "Winter Hackathon 2026 registration closes", null, 7, "medium", "Arjun Nair", "Teams of 2 to 4. The registration form is pinned in the group.", "Registrations for the Winter Hackathon close this week. Teams of 2 to 4, form link is pinned."),
    item("i11", "chat-club", "announcement", "Club recruitment results are out", null, null, "low", "Coding Club", "Selected members are listed in the pinned sheet. Onboarding details will follow.", "Recruitment results are out! Check the pinned sheet.", true),
    item("i12", "chat-hostel", "announcement", "Mess fee payment deadline", null, 8, "high", "Hostel Admin", "Pay next semester's mess fee online. A late fine applies after the deadline.", "Important: mess fee for next semester must be paid online. Late fine applies after the deadline."),
    item("i13", "chat-hostel", "announcement", "Water supply maintenance", null, 1, "low", "Warden Office", "Water supply will be off from 10 AM to 2 PM for tank cleaning.", "Notice: water supply will be off from 10 AM to 2 PM for tank cleaning."),
    item("i14", "chat-hostel", "event", "Block C cultural night", null, 13, "low", "Hostel Committee", "Open-mic and music night in the common room from 7 PM. Sign up to perform.", "Block C cultural night in the common room, 7 PM. Sign-up sheet is with the committee."),
  ];

  const activity: ActivityEntry[] = [
    { id: "a1", kind: "analyzed", title: "CSE 3rd Year – Section B", detail: "1,284 messages analyzed · 6 items found", at: hoursAgo(2) },
    { id: "a2", kind: "extracted", title: "DBMS Assignment 3 – Normalization", detail: "Assignment · from Prof. Anita Rao", at: hoursAgo(2) },
    { id: "a3", kind: "extracted", title: "Operating Systems Mid-Sem", detail: "Exam · from Rahul (CR)", at: hoursAgo(2) },
    { id: "a4", kind: "completed", title: "DSA Problem Set 5", detail: "Marked as completed", at: hoursAgo(20) },
    { id: "a5", kind: "analyzed", title: "DBMS Lab Group", detail: "412 messages analyzed · 2 items found", at: hoursAgo(26) },
    { id: "a6", kind: "extracted", title: "Workshop: Intro to Docker", detail: "Event · from Arjun Nair", at: hoursAgo(51) },
  ];

  return { chats, items, activity };
}
