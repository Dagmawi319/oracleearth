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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep navigation in TanStack file routes and the persistent workspace in the root layout, because the hosting framework requires its native router.
- Import Cesium dynamically inside a browser effect and serve/bundle its static workers and Natural Earth reference tiles via a pre-middleware Vite plugin in `vite.config.ts`, so SSR stays safe and assets resolve in dev and edge builds without an imagery token.
- Keep typed external Python API services in `src/lib/api` and call them from browser queries or user actions, because loopback is the researcher's local backend, not the hosting server.
- Use only backend-returned observations, evidence, analysis results and AI answers; static pilot locations and reference cartography are not scientific observations.

- Keep browser display preferences in the workspace context and persist only non-scientific display choices locally, so presentation settings never masquerade as observation records.
- Extend backend response types only with optional metadata and preserve endpoint paths and request payloads, so UI enhancements remain compatible with the independent Flask contracts.
