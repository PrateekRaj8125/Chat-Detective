# Chat Detective backend

Node 22.5+ · Express · SQLite · optional Claude (Anthropic API).

```bash
npm install
copy .env.example .env     # then (optionally) paste ANTHROPIC_API_KEY
npm run seed             # optional: load a sample class chat
npm run dev              # http://localhost:4000
npm test
```

## Endpoints

| Method | Path               | Purpose                                            |
| ------ | ------------------ | -------------------------------------------------- |
| GET    | /api/health        | status + which AI engine is active                 |
| GET    | /api/items         | all extracted items                                |
| PATCH  | /api/items/:id     | `{ "completed": true }`                          |
| GET    | /api/chats         | analyzed chats                                     |
| POST   | /api/chats/analyze | `{ "fileName", "text" }` → parse, extract, save |
| DELETE | /api/chats/:id     | remove a chat and its items                        |
| GET    | /api/activity      | recent activity feed                               |
| POST   | /api/assistant     | `{ "question" }` → `{ text, sources }`        |
| DELETE | /api/data          | wipe everything                                    |

Without `ANTHROPIC_API_KEY` the built-in rule-based extractor/assistant is used.
If a Claude call fails, the server logs it and falls back to the rules automatically.
