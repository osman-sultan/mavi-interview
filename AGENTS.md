# Interview app

Built live in about an hour, with someone watching. `frontend/` is Next.js and shadcn/ui (Base UI, Phosphor icons), run with bun. `backend/` is FastAPI, run with uv.

## How to work

- Start with a few lines: what you'll build, what you're assuming, what you're leaving out. Ask at most three questions, in one go, each with a suggested answer. Product direction is the user's call. Don't ask permission for anything easy to undo.
- Call the outside API with curl and read the real response before writing models.
- Decide the shape of the data first, then the logic.
- Build one thin path from outside API to screen, prove it works, commit, then add the next. Keep the app running throughout.
- Fewer features, finished properly. Every view of data has loading, empty and error states.
- Prove changes in the running app with the `verify-app` skill. Passing checks is not proof.
- Never weaken a check to make it pass. If a check seems wrong, say so.
- Look up library docs with Context7 before using an API you're not sure of. Versions here are newer than your training data.
- Use `architect`, `prototype`, `grilling` and `diagnosing-bugs` only when the user asks for them by name.
- No subagents, spec files, new test frameworks or extra services unless asked.
- Keep each change small enough to read and explain. Commits are small, with no agent attribution.

## How it fits together

- `bun dev` runs both, on ports 3000 and 8000. `bun run check` runs types, lint and tests. `bun run format` fixes formatting.
- The browser calls `/api/...` on Next, which passes it to FastAPI. Outside APIs are only called from the backend.
- Backend: take `HttpClient` from `app/clients.py`, call `raise_for_status()`, and parse the response into a Pydantic model that keeps only what the UI needs. Failures then become a 502 with a readable message. Add an `APIRouter` file per feature.
- Frontend: fetch with TanStack Query and `api()` from `lib/api.ts`. Its types mirror the Pydantic models, so change both together.
- Add UI pieces with `bunx --bun shadcn@latest add <name>` inside `frontend/`.
- TypeScript is 7, so linting is Biome. Don't add ESLint: its TypeScript plugin doesn't support 7 yet.
- Lint also blocks raw colors and `useEffect` in components. The message says what to do instead.
- Skills live in `.agents/skills`. `.claude/skills` is a link to it.
- Keys go in `backend/.env`, never in the frontend.
- If data has to be saved, `uv add sqlmodel` and use a SQLite file.
