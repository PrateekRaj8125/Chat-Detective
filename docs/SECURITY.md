# Security Policy

## Supported Versions

The following versions are currently supported with security updates:

| Version | Supported |
| --- | --- |
| Latest (`main`) | ✅ |
| Older versions | ❌ |

---

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly.

### 📧 Contact:

<prateek.raj.indt@gmail.com>

Please do **not** open a public GitHub issue for security problems.

---

## Reporting Guidelines

When reporting a vulnerability, include:

* Description of the issue
* Affected component (API, chat parser, extractor, AI integration, SQLite store, frontend)
* Steps to reproduce (a sample request or chat file is ideal)
* Potential impact
* Suggested fix (if available)

---

## Response Process

* Acknowledgement within 48 hours
* Investigation and validation
* Fix development and testing
* Responsible disclosure after resolution

---

## Scope of Security

Chat Detective is a **student / educational project**, so:

* There is **no authentication, no user accounts and no rate limiting**; anyone who can reach the API can read, change or delete all data, including via `DELETE /api/data`
* Chat contents and extracted items are stored in a local SQLite file **without encryption**
* When `ANTHROPIC_API_KEY` is set, uploaded chat text is **sent to the Anthropic API** for analysis
* The API accepts JSON bodies up to 12 MB and chat uploads are limited to about 10 MB
* CORS always allows any `localhost` / `127.0.0.1` origin, plus anything listed in `CORS_ORIGIN`
* Extraction results (dates, priorities) are best-effort and may be wrong

Despite this, we take security concerns seriously.

### Areas of Particular Interest

Reports are especially welcome for:

* Malformed or huge chat files that crash the service or cause excessive CPU or memory use (for example regex backtracking in the parser)
* Injection or path issues in the SQLite layer
* Insecure CORS behaviour
* Secrets (`ANTHROPIC_API_KEY`) leaking through logs, API responses, the frontend bundle or the repository
* Prompt injection through chat messages that changes AI output in harmful ways
* Stored or reflected XSS when chat text is rendered in the dashboard
* Vulnerable dependencies in either `package-lock.json`

---

## Best Practices for Users

* Run Chat Detective locally or in a controlled environment
* Do not expose the API publicly without authentication, TLS and rate limiting in front of it
* Keep `backend/.env` and `backend/data/` out of version control
* Never commit `ANTHROPIC_API_KEY`; rotate it immediately if it leaks
* Set `CORS_ORIGIN` to your real frontend origin if you deploy it
* Remove personal data from chats, or leave the API key empty to keep everything local
* Do not upload chats containing passwords, OTPs or other sensitive information
* Delete uploaded chats you no longer need (History page or `DELETE /api/chats/:id`)
* Keep Node.js and npm dependencies updated

---

## Responsible Disclosure

Please do not publicly disclose vulnerabilities until they are resolved.

---

Thank you for helping keep this project secure 🔒
