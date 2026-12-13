// MOCK ONLY: a WhatsApp export generated around today's date for "Try Sample Chat".

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 86_400_000;

export const SAMPLE_CHAT_FILE_NAME = "WhatsApp Chat with CSE 3rd Year - Section B.txt";

export function buildSampleChat(now: Date): string {
  const day = (offset: number) => new Date(now.getTime() + offset * DAY_MS);
  const label = (offset: number) => `${day(offset).getDate()} ${MONTHS[day(offset).getMonth()]}`;
  const stamp = (offset: number, time: string) => {
    const d = day(offset);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}/${mm}/${String(d.getFullYear()).slice(2)}, ${time}`;
  };

  const lines: [number, string, string, string][] = [
    [-3, "8:02 am", "Rahul (CR)", "Good morning everyone"],
    [-3, "8:05 am", "Ishaan", "gm 🙌"],
    [-3, "8:40 am", "Prof. Anita Rao", `Submit DBMS Assignment 3 (normalization up to BCNF) on the portal by ${label(2)}, 11:59 PM. Late submissions will not be graded.`],
    [-3, "8:41 am", "Meera", "noted ma'am"],
    [-3, "8:44 am", "Ishaan", "is it handwritten or typed?"],
    [-3, "8:50 am", "Prof. Anita Rao", "Typed PDF only."],
    [-3, "11:12 am", "Kabir", "anyone going to canteen"],
    [-3, "11:13 am", "Tanvi", "5 mins"],
    [-3, "2:30 pm", "Rahul (CR)", `Important: OS mid-sem exam is on ${label(6)} at 10 AM in Room 204. Syllabus is Units 1 to 3.`],
    [-3, "2:31 pm", "Kabir", "units 1-3 full??"],
    [-3, "2:33 pm", "Rahul (CR)", "yes full"],
    [-3, "2:35 pm", "Meera", "😭😭"],
    [-2, "9:10 am", "Sneha Kulkarni", `Sharing the Java assignment PDF. Mini project on a library management system, groups of 3, submission on ${label(9)}.`],
    [-2, "9:11 am", "Sneha Kulkarni", "<Media omitted>"],
    [-2, "9:15 am", "Ishaan", "thanks sneha"],
    [-2, "9:20 am", "Tanvi", "who wants to team up"],
    [-2, "9:21 am", "Kabir", "me"],
    [-2, "12:45 pm", "Dept. Office", `Notice: all classes are suspended on ${label(4)} for the university sports day. Labs will be rescheduled.`],
    [-2, "12:50 pm", "Meera", "finally a break"],
    [-2, "4:05 pm", "Prof. Mehta", `CN Quiz 2 will be conducted on ${label(3)} in the first hour. It covers the transport layer.`],
    [-2, "4:06 pm", "Kabir", "sir will it be mcq"],
    [-2, "4:20 pm", "Prof. Mehta", "MCQ and two short answers."],
    [-1, "10:00 am", "Arjun Nair", `Coding Club is hosting a Docker workshop tomorrow at 4 PM in Lab 3. Bring your laptops.`],
    [-1, "10:02 am", "Tanvi", "is it open for all years"],
    [-1, "10:03 am", "Arjun Nair", "yes"],
    [-1, "1:15 pm", "Rahul (CR)", `Reminder: last date to pay the exam fee is ${label(5)}. It is mandatory for hall ticket generation.`],
    [-1, "1:16 pm", "Ishaan", "how much is it"],
    [-1, "1:18 pm", "Rahul (CR)", "check the portal"],
    [-1, "6:40 pm", "Lab Assistant Kiran", `DBMS lab record submission is on ${label(5)}. Records without index signatures will be returned.`],
    [-1, "9:55 pm", "Kabir", "anyone has OS unit 2 notes"],
    [-1, "9:58 pm", "Meera", "sending in 10"],
    [0, "7:45 am", "Arjun Nair", `Registrations for the Winter Hackathon close on ${label(7)}. Teams of 2 to 4, form link is pinned.`],
    [0, "7:50 am", "Tanvi", "count me in"],
    [0, "8:05 am", "Prof. Anita Rao", `DSA test for Section B is on ${label(10)}. Trees and graphs only.`],
    [0, "8:06 am", "Ishaan", "ok ma'am"],
  ];

  return [
    `${stamp(-3, "8:00 am")} - Messages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or share them.`,
    ...lines.map(([offset, time, sender, text]) => `${stamp(offset, time)} - ${sender}: ${text}`),
  ].join("\n");
}
