import { describe, expect, it } from "vitest";

import { parseWhatsAppChat } from "@/lib/whatsapp";
import { extractItems } from "@/services/mock/extractor";

const EXPORT = [
  "12/12/26, 9:14 am - Messages and calls are end-to-end encrypted.",
  "12/12/26, 9:15 am - Prof. Rao: Submit DBMS Assignment 3 by 15 Dec on the portal.",
  "Late submissions will not be graded.",
  "12/12/26, 9:17 am - Rahul: ok",
  "[12/12/26, 9:18:05 PM] Sneha: thanks!",
].join("\n");

describe("WhatsApp export parsing", () => {
  it("counts only real messages, joining continuation lines and skipping system notices", () => {
    const messages = parseWhatsAppChat(EXPORT);

    expect(messages).toHaveLength(3);
    expect(messages[0]?.sender).toBe("Prof. Rao");
    expect(messages[0]?.text).toContain("Late submissions");
    expect(messages[2]?.date.getHours()).toBe(21);
  });

  it("finds the assignment and its due date in the sample analysis", () => {
    const items = extractItems(parseWhatsAppChat(EXPORT), new Date(2026, 11, 12));

    expect(items).toHaveLength(1);
    expect(items[0]?.category).toBe("assignment");
    expect(items[0]?.title).toBe("DBMS Assignment 3");
    expect(new Date(items[0]?.date ?? "").toDateString()).toBe(
      new Date(2026, 11, 15).toDateString(),
    );
  });
});
