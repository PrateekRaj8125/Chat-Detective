// Reads a WhatsApp "Export chat" .txt file into messages. Handles the Android
// ("12/12/26, 9:41 pm - Name: text") and iOS ("[12/12/26, 9:41:22 PM] Name: text") layouts.

export interface ParsedMessage {
  date: Date;
  sender: string;
  text: string;
}

const HEADER =
  /^[\u200e\u200f]?\[?(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?(?:\s*([AaPp])\.?\s?[Mm]\.?)?\]?\s*(?:[-–]\s*)?(.*)$/;

export function parseWhatsAppChat(raw: string): ParsedMessage[] {
  const messages: ParsedMessage[] = [];
  let current: ParsedMessage | undefined;

  for (const line of raw.split(/\r?\n/)) {
    const match = HEADER.exec(line);
    if (!match) {
      // A line without a timestamp continues the previous message.
      if (current && line.trim()) current.text += `\n${line}`;
      continue;
    }

    const [, a = "1", b = "1", y = "2000", h = "0", min = "0", meridiem, rest = ""] = match;
    const split = rest.indexOf(": ");
    if (split === -1 || split > 60) {
      // Timestamped line with no sender: a system notice ("X joined", encryption banner).
      current = undefined;
      continue;
    }

    let day = Number(a);
    let month = Number(b);
    if (month > 12 && day <= 12) [day, month] = [month, day];
    const year = y.length === 2 ? 2000 + Number(y) : Number(y);
    let hour = Number(h);
    if (meridiem) {
      const pm = meridiem.toLowerCase() === "p";
      if (pm && hour < 12) hour += 12;
      if (!pm && hour === 12) hour = 0;
    }

    current = {
      date: new Date(year, month - 1, day, hour, Number(min)),
      sender: rest.slice(0, split).trim(),
      text: rest.slice(split + 2).trim(),
    };
    messages.push(current);
  }

  return messages;
}
