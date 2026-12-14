# 🕵️ Chat Detective

**Turn noisy class group chats into a clean list of deadlines, exams, events and announcements.**

![Chat Detective Banner](docs/chat-detective-banner.png)

Chat Detective reads an exported WhatsApp chat, finds the messages that matter (assignment deadlines, quizzes, events, notices), and shows them as a prioritised task list you can tick off. It ships as an **Express + SQLite backend** with a **React (TanStack Start) dashboard**, and can optionally use **Claude** for smarter extraction.

> [!NOTE]
> Chat Detective is a **student / educational project**. Without an API key it uses a rule-based extractor that can miss or misread messages. Always double-check important dates. Creating Google Calendar events is **not** implemented yet. See [Implemented vs. Not Implemented](#-implemented-vs-not-implemented).

---

## 📌 Overview

Class chats are full of memes, "ok sir" replies and forwarded images, and the one message that says *"Assignment 3 due 20 December, 5 pm"* gets buried. Missing it costs marks.

Chat Detective addresses this by:

- **Parsing** WhatsApp "Export chat" `.txt` files (Android and iOS layouts).
- **Extracting** deadlines, exams, events and announcements with dates, subjects, senders and priorities.
- **Keeping the source**: every item links back to the original message.
- **Tracking progress**: mark items completed and review an activity history.
- **Answering questions** such as "What is due this week?" through a small assistant.
- **Persisting everything** locally in SQLite.

The project is built with **TypeScript**, **Node.js**, **Express**, **SQLite**, **Zod**, **React**, **TanStack Start**, **Tailwind CSS** and optionally the **Anthropic API**.

---

## 🚀 Features

### Chat Handling

- WhatsApp `.txt` export parsing (Android `12/12/26, 9:41 pm - Name: text` and iOS `[12/12/26, 9:41:22 PM] Name: text`)
- Multi-line messages joined correctly, system notices ignored
- Upload size limit of 10 MB, input validated with Zod

### Extraction

- Four categories: `assignment`, `exam`, `event`, `announcement`
- Three priorities: `high`, `medium`, `low`
- Subject detection, due date, sender and original message kept for each item
- **Rule-based engine** that works offline, no key required
- **Claude engine** (optional): chat is split into 300-message chunks, newest first, and merged and de-duplicated; automatic fallback to the rules if a call fails

### Assistant

- Ask questions in plain language, up to 500 characters
- Answers come with up to three source messages

### Dashboard

Built with React, TanStack Router/Query, Tailwind and shadcn/ui:

- **Dashboard** overview
- **Analyze** page to upload a chat
- **Tasks** and **Announcements** lists with completion toggles
- **History** of analysed chats and activity
- **Settings** including backend connection status

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    U[Student] --> FE[React + TanStack Start Frontend]
    FE -->|REST /api| API[Express API]
    API --> V[Zod Validation]
    V --> P[WhatsApp Parser]
    P --> X{Engine}
    X -->|no key| R[Rule-based Extractor]
    X -->|ANTHROPIC_API_KEY set| C[Claude Extractor]
    C -.->|on failure| R
    R --> DB[(SQLite)]
    C --> DB
    DB --> API
    API --> FE
    G[Google Calendar - planned] -.-> DB
```

The API key is read on the server only and is never sent to the browser. If no backend URL is configured, the frontend falls back to built-in sample data so the UI can still be demoed.

---

## 📂 Project Structure

```text
chat-detective/
├── backend/
│   ├── src/
│   │   ├── index.ts         # Server entry point
│   │   ├── app.ts           # Express routes, CORS, error handling
│   │   ├── config.ts        # Environment configuration
│   │   ├── db.ts            # SQLite schema (chats, items, activity)
│   │   ├── service.ts       # Business logic
│   │   ├── whatsapp.ts      # WhatsApp export parser
│   │   ├── extractor.ts     # Rule-based extraction
│   │   ├── ai.ts            # Claude extraction and Q&A
│   │   ├── assistant.ts     # Rule-based Q&A
│   │   ├── seed.ts          # Sample data loader
│   │   └── types.ts
│   ├── test/api.test.ts
│   ├── data/                # SQLite database (git-ignored)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── routes/          # index, analyze, tasks, announcements, history, settings
│   │   ├── components/      # UI components (shadcn/ui)
│   │   ├── services/        # API client and sample-data fallback
│   │   ├── lib/             # Types, queries, WhatsApp helper
│   │   └── test/
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── CONTRIBUTING.md
│   ├── CODE_OF_CONDUCT.md
│   └── SECURITY.md
└── README.md
```

---

## 🧠 How It Works

### 1. Export and Upload a Chat

In WhatsApp, open the group → **Export chat** → **Without media**, then upload the `.txt` file on the **Analyze** page. The frontend sends:

```json
{
  "fileName": "Chat.txt",
  "text": "12/12/26, 9:00 am - Prof: Assignment 3 submission deadline is 20 December 5pm\n..."
}
```

### 2. Parse

The parser turns the file into messages with a timestamp, sender and text. Continuation lines are merged into the previous message and join/encryption notices are dropped.

### 3. Extract

```text
"Assignment 3 submission deadline is 20 December 5pm"
        ↓
category: assignment   title: Assignment 3
date: 2026-12-20       priority: medium   sender: Prof
```

### 4. Review

Items appear on the dashboard sorted by date and priority. Tick them off, filter by category, or ask the assistant *"What is due this week?"*.

---

## 🔌 API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Status and which engine is active |
| GET | `/api/items` | All extracted items |
| PATCH | `/api/items/:id` | `{ "completed": true }` |
| GET | `/api/chats` | Analysed chats |
| POST | `/api/chats/analyze` | `{ fileName, text }` → parse, extract, save |
| DELETE | `/api/chats/:id` | Remove a chat and its items |
| GET | `/api/activity` | Recent activity feed |
| POST | `/api/assistant` | `{ question }` → `{ text, sources }` |
| DELETE | `/api/data` | Wipe everything |

> [!WARNING]
> The API has **no authentication**. Anyone who can reach it can read or delete your data (including `DELETE /api/data`). Run it locally only. See [SECURITY.md](docs/SECURITY.md).

---

## ⚙️ Installation

Requires **Node.js 22.5 or newer** (the backend uses the built-in `node:sqlite`).

> [!WARNING]
> Use the Command Prompt Terminal only; in other terminals some of the commands may not work.

```bash
git clone https://github.com/PrateekRaj8125/Chat-Detective.git
```

>[!NOTE]
> To use Claude AI as the parser: Go to the file `code/backend/.env` and add **Your API KEY** in the `ANTHROPIC_API_KEY=` line.
>
> Get a key at <https://console.anthropic.com/> -> API Keys.
>
> Leave empty to run with the built-in rule-based extractor (no internet needed).

### Backend

```bash
cd Chat-Detective/code/backend
npm install
copy .env.example .env     # optional: add ANTHROPIC_API_KEY
npm run seed             # optional: load a sample class chat
npm run dev
```

Check `http://localhost:4000/api/health`.

### Frontend

In a second terminal:

```bash
cd Chat-Detective/code/frontend
npm install
copy .env.example .env     # VITE_API_BASE_URL=http://localhost:4000
npm run dev
```

Open the URL Vite prints (usually `http://localhost:8080`).
>[!NOTE]
>The URL provided is not common for every machine, so check the frontend terminal for the printed URL.

> [!NOTE]
> Remove or comment out `VITE_API_BASE_URL` to run the UI on built-in sample data without a backend.

---

## 🔧 Configuration

**Backend** (`backend/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `4000`) |
| `DATABASE_PATH` | SQLite file location (default `./data/chat-detective.db`) |
| `CORS_ORIGIN` | Extra allowed browser origins, comma separated (any `localhost` port is always allowed) |
| `ANTHROPIC_API_KEY` | Enables Claude extraction and Q&A when set |
| `ANTHROPIC_MODEL` | Model name (default `claude-sonnet-5-5`) |
| `AI_MAX_CHUNKS` | Max 300-message chunks sent to the AI per upload (default `12`) |

**Frontend** (`frontend/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Backend base URL, no trailing slash |

> [!WARNING]
> When `ANTHROPIC_API_KEY` is set, chat text is sent to the Anthropic API. Do not upload chats containing private information you are not comfortable sharing.

---

## 🧪 Running Tests

```bash
cd backend && npm test
cd ../frontend && npm test
```

---

## ✅ Implemented vs. Not Implemented

### Implemented

- WhatsApp export parser (Android and iOS formats)
- Rule-based extraction and Q&A
- Optional Claude extraction with automatic fallback
- REST API, SQLite persistence, input validation
- React dashboard with tasks, announcements, history and settings

### Not implemented

- Google Calendar event creation
- Telegram export parsing
- Authentication, user accounts and rate limiting
- Reminders and notifications
- Docker setup and CI pipeline

### Important Notes

- The rule-based extractor is heuristic and can miss messages such as informal "quiz on Monday" notices. Check results before relying on them.
- Relative dates ("tomorrow", "Monday") depend on the message timestamp.
- Claude output is checked and de-duplicated but can still be wrong.

---

## 📈 Future Enhancements

- Create Google Calendar events from extracted deadlines
- Telegram chat support
- Reminder notifications before deadlines
- Authentication and per-user data
- Better rule-based date understanding
- Docker and CI

---

## 🛠️ Tech Stack

### Backend Stack

- Node.js 22+, TypeScript
- Express, CORS, Zod
- SQLite (`node:sqlite`)
- Anthropic API (optional)
- Vitest

### Frontend Stack

- React 19, TypeScript, Vite
- TanStack Start, Router and Query
- Tailwind CSS, Radix UI / shadcn/ui
- Recharts, Lucide React

---

## 🤝 Contributing

Contributions are welcome. Please read:

- [Contributing Guidelines](docs/CONTRIBUTING.md)
- [Code of Conduct](docs/CODE_OF_CONDUCT.md)
- [Security Policy](docs/SECURITY.md)

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

### Prateek Raj

Computer Science Student

Machine Learning & Quantum Computing Enthusiast

Mail - [prateek.raj.indt@gmail.com](mailto:prateek.raj.indt@gmail.com)
