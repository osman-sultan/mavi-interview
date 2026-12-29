# Interview app

Built live in about an hour, with an interviewer watching.

## Commands

- Run frontend and backend: `bun dev`
- Types, lint and tests: `bun run check`
- Fix formatting: `bun run format`
- One backend test: `cd backend && uv run pytest -k <name>`
- Prove a change in the real app: the `verify-app` skill

## Working here

- Ask questions once, three at most, each with a suggested answer. Then get going.
- Curl an external API and read the real response before writing models for it.
- Build in vertical slices, not layer by layer. Each slice goes through the external API, backend and UI, and can be demoed on its own. Verify and commit it before starting the next.
- Do what was asked. If you notice other work worth doing, list it at the end and leave it alone.
- Keep each change small enough for the user to read and explain out loud.
- Finish fewer features properly, with loading, empty and error states.
- Run `bun run check` once per slice, before calling it done. Don't re-run checks that passed unless the code changed. Never weaken a check to make it pass: no loosened or skipped tests, new `biome-ignore`, `ty: ignore` or `noqa`, or `--no-verify`. If a check seems wrong, say so and ask.
- Commits are small. No `Co-Authored-By` or other agent attribution.
- UI text uses sentence case.
- `architect`, `prototype`, `grilling` and `diagnosing-bugs` are for when the user asks for them by name.

## Gotchas

- Call external APIs from the backend only. Let `raise_for_status()` and Pydantic errors through: `app/main.py` turns them into a 502 the UI can show, so don't wrap them in try/except.
- Keys go in `backend/.env`. Nothing loads it for you: read it with `pydantic-settings`.
- To save data, use SQLModel with a SQLite file.
- Linting is Biome because ESLint's TypeScript plugin doesn't support TypeScript 7. Don't add ESLint.
