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
- Curl an outside API and read the real response before writing models for it.
- Build one thin path from outside API to screen, prove it, commit, then add the next. Keep each change small enough for the user to read and explain out loud.
- Finish fewer features properly, with loading, empty and error states.
- No subagents, spec files, new test frameworks or extra services unless asked.
- Run `bun run check` before calling work done. Never weaken a check to make it pass: no loosened or skipped tests, new `biome-ignore`, `ty: ignore` or `noqa`, or `--no-verify`. If a check seems wrong, say so and ask.
- Commits are small. No `Co-Authored-By` or other agent attribution.
- UI text uses sentence case.
- `architect`, `prototype`, `grilling` and `diagnosing-bugs` are for when the user asks for them by name.

## Gotchas

- Call outside APIs from the backend only. Let `raise_for_status()` and Pydantic errors through: `app/main.py` turns them into a 502 the UI can show, so don't wrap them in try/except.
- Keys go in `backend/.env`. Nothing loads it for you: read it with `pydantic-settings`.
- To save data, use SQLModel with a SQLite file.
- Linting is Biome because ESLint's TypeScript plugin doesn't support TypeScript 7. Don't add ESLint.
