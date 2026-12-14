# Contributing Guidelines

Thank you for your interest in contributing to **Chat Detective**! 🚀

---

## How to Contribute

You can contribute in several ways:

* Reporting bugs
* Suggesting new features or improvements
* Improving the rule-based extractor (dates, subjects, priorities)
* Improving the Claude prompts and result merging
* Supporting new chat export formats
* Enhancing the React dashboard
* Writing tests
* Improving documentation

---

## Getting Started

### 1. Fork the Repository

Click the **Fork** button on GitHub to create your own copy of the repository.

### 2. Clone Your Fork

>[!Warning]
>Use the Command Prompt Terminal only; in other terminals some of the commands may not work.

```bash
git clone https://github.com/PrateekRaj8125/Chat-Detective.git
```

### 3. Navigate to the Project Directory

```bash
cd Chat-Detective/code
```

>[!NOTE]
> To use Claude AI as the parser: Go to the file `code/backend/.env` and add **Your API KEY** in the `ANTHROPIC_API_KEY=` line.
>
> Get a key at <https://console.anthropic.com/> -> API Keys.
>
> Leave empty to run with the built-in rule-based extractor (no internet needed).

### 4. Set Up the Backend

Requires **Node.js 22.5+**.

```bash
cd backend
npm install
copy .env.example .env     # optional: add ANTHROPIC_API_KEY
npm run seed             # optional: sample chat
npm run dev
```

Check the API at:

```text
http://localhost:4000/api/health
```

### 5. Set Up the Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open:

```text
http://localhost:8080
```

>[!Note]
>The URL provided is not common for every machine, so check the frontend terminal for the printed URL.

### 6. Run the Tests

```bash
cd backend && npm test
cd ../frontend && npm test
```

> [!NOTE]
> You do not need an Anthropic API key to contribute. The rule-based engine runs offline, and the Claude path is tested with a mocked API.

---

## Development Guidelines

When contributing code:

* Follow clean and readable coding practices.
* Keep parser, extractor and service logic small and independently testable.
* Keep AI code isolated in `ai.ts` so the app works without it and falls back to the rules.
* Use meaningful variable and function names.
* Add comments where the logic is not obvious.
* Validate all external input at the API boundary (Zod).
* Never send secrets to the browser; the API key stays on the server.
* Avoid breaking existing functionality.
* Ensure all changes are tested before submission.

---

## Project Structure

```text
chat-detective/
├── backend/
│   ├── src/
│   │   ├── app.ts           # Express routes and error handling
│   │   ├── service.ts       # Business logic
│   │   ├── whatsapp.ts      # Export parser
│   │   ├── extractor.ts     # Rule-based extraction
│   │   ├── ai.ts            # Claude integration
│   │   ├── assistant.ts     # Rule-based Q&A
│   │   ├── db.ts            # SQLite schema
│   │   └── config.ts
│   └── test/
├── frontend/
│   ├── src/
│   │   ├── routes/          # Pages
│   │   ├── components/      # UI components
│   │   ├── services/        # API client + sample data
│   │   ├── lib/
│   │   └── test/
├── docs/
│   ├── CONTRIBUTING.md
│   ├── CODE_OF_CONDUCT.md
│   └── SECURITY.md
└── README.md
```

---

## Areas for Contribution

### Parsing & Extraction

Possible enhancements:

* Telegram and other chat export formats
* Better relative-date handling ("next Friday", "end of week")
* More date and time formats and languages
* Better subject and course-code detection
* Fewer false positives on casual messages

---

### AI Integration

Possible enhancements:

* Prompt improvements with documented examples
* Confidence scores for extracted items
* Evaluation set of labelled messages and accuracy reporting
* Cost and token controls

---

### Integrations

Possible enhancements:

* Google Calendar event creation
* Reminder notifications
* Export to `.ics`

---

### Platform & Infrastructure

Possible enhancements:

* Authentication and rate limiting
* Docker setup
* CI pipeline and dependency scanning
* Structured logging

---

### Dashboard

Possible enhancements:

* Calendar view of deadlines
* Search and filters
* Edit extracted items manually
* Accessibility improvements
* Dark mode polish

---

## Commit Guidelines

Use clear and descriptive commit messages.

Examples:

```text
feat: parse Telegram JSON exports

fix: handle 24-hour timestamps without meridiem

docs: update setup steps

test: add parser test for multi-line messages

refactor: split extractor date helpers

ui: improve task list filters
```

---

## Pull Request Process

### 1. Create a New Branch

```bash
git checkout -b feature/your-feature-name
```

### 2. Make Your Changes

Implement your feature, bug fix, or improvement.

### 3. Test Your Changes

Verify that:

* `npm test` passes in `backend/` (and `frontend/` if you changed it).
* `npm run typecheck` passes in `backend/`.
* The API starts and `/api/health` responds.
* The frontend builds (`npm run build`) if you changed it.
* New functionality behaves as expected and has a test where practical.

### 4. Commit and Push

```bash
git add .

git commit -m "feat: your feature description"

git push origin feature/your-feature-name
```

### 5. Open a Pull Request

Include:

* A clear description of the changes
* Motivation for the changes
* Example chat lines before/after for extractor changes
* Screenshots (for UI changes)
* Related issue references (if applicable)

---

## Code Style

### TypeScript (Backend)

* Use strict types; avoid `any`.
* Keep functions concise and modular.
* Use descriptive names.
* Prefer readability over clever code.

### TypeScript / React (Frontend)

* Use consistent formatting (`npm run format`).
* Keep components small and focused.
* Keep UI changes aligned with the existing design.

### AI & Prompts

* Document prompt changes and why they help.
* Never present AI output as guaranteed to be correct.
* Always keep the rule-based fallback working.

---

## Security & Secrets

* Never commit API keys, tokens or `.env` files (for example `ANTHROPIC_API_KEY`).
* Do not commit generated databases (`backend/data/`), build output or `node_modules`.
* Do not commit real chat exports; use anonymised or invented sample data.
* Report vulnerabilities privately. See [SECURITY.md](SECURITY.md).

---

## Reporting Issues

When reporting issues, please include:

* Description of the problem
* Steps to reproduce
* Expected behaviour
* Actual behaviour
* A few anonymised chat lines that reproduce it (if applicable)
* Screenshots (if applicable)
* Environment information

Example:

```text
Operating System:
Node Version:
Chat export source (Android / iOS):
AI engine (rule-based / Claude):
Error Message:
```

---

## Future Contribution Opportunities

The following areas are planned for future development:

* Google Calendar integration
* Telegram support
* Reminder notifications
* Authentication and per-user data
* Docker and CI
* Evaluation dataset for extraction accuracy

---

## Questions?

If you have questions, suggestions, or ideas, feel free to:

* Open an Issue
* Start a Discussion
* Submit a Pull Request

---

## Thank You

Your contributions help students never miss a deadline buried in a group chat.

Happy Coding! 🎯
