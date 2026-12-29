# Interview app

Blank starter: Next.js and shadcn/ui in `frontend/`, FastAPI in `backend/`. Needs bun and uv.

```bash
bun run setup
bun dev
```

App: http://localhost:3000. API docs: http://localhost:8000/docs.

`bun run check` runs types, lint and tests. `bun run build` does a production build.

## Where the setup comes from

- pstack (Lauren Tan): the `architect` skill, a scripted way to drive the real app (`verify-app`), lint rules and hooks instead of reminders.
- Matt Pocock: the `prototype`, `grilling` and `diagnosing-bugs` skills.
- Addy Osmani: thin slices, stated assumptions, checking outside data where it enters.
- Official skills from shadcn/ui, FastAPI and Vercel.

Works with Claude Code and Antigravity (Gemini). Both read `AGENTS.md`, the same skills and the same stop hook.
