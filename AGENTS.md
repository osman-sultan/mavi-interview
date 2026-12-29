# Interview app

A small full-stack app built live in about an hour. Working beats complete.

- Get one path working end to end first, then add to it. Keep the app runnable after every change.
- Call outside APIs from route handlers in `src/app/api/`, never from the browser. Check the response with zod and return only the fields the UI needs.
- Call the real API with curl and look at the response before writing types for it.
- Client data goes through TanStack Query. Every data view needs loading, empty and error states.
- Use the shadcn components in `src/components/ui` before writing new ones. This is the Base UI version, so use `render`, not `asChild`.
- If data has to be saved, use the built-in `node:sqlite` with a file in `data/`. Don't add a database service.
- Keys go in `.env.local`, without the `NEXT_PUBLIC_` prefix.
- Ask before adding a dependency.
- Run `bun run check` and try the change in the browser before calling it done.
- Small commits, no agent attribution.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
