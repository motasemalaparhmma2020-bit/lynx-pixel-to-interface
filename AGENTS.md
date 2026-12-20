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

- `src/domain/` holds pure TypeScript business rules (no React, no DOM, no browser APIs). Why: it must port to Lynx unchanged.
- `src/data/` holds demo data only; `src/state/` holds the app store and actions. Screens call actions, never mutate state directly. Why: one place to swap in real storage and sync later.
- `src/components/oyo/` is the shared presentation library (Screen, BottomNav, headers, tiles, sheets, Money). New screens compose it instead of restyling. Why: about 160 screens share one look.
- Each phone screen is one flat route file in `src/routes/` built with `<Screen>`. Why: one file per screen maps directly to a Lynx page.
- Entries whose screen is not built yet call `comingSoon()`. Why: never fake a feature.
- Amounts render through `<Money>` and `formatAmount` with Latin digits. Why: consistent numbers across screens.
- Customer records persist in Lovable Cloud with owner-scoped RLS and authenticated server functions; public demo browsing stays available without sign-in. Why: customer contact data must never become public or be stored only in the browser.
