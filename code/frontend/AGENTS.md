<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture

- All data access goes through `src/services/chat-service.ts`; components and routes never call `fetch` or import `src/services/mock/*` directly. Why: the user's Spring Boot backend replaces the mock one function at a time.
- Sample data and the stand-in analysis live only in `src/services/mock/`. Why: mock behaviour must stay clearly separated from real API calls.
- The backend base URL is read from `VITE_API_BASE_URL` in `src/services/http.ts` only. Why: one place to configure the backend.
- Data is fetched in the browser with `useQuery` (no route loaders). Why: the backend runs on the user's machine and is not reachable during server rendering.
- Colors come from the tokens in `src/styles.css`; tone badges go through `src/components/pill.tsx`. Why: one consistent design system.
