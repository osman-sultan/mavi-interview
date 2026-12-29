# Interview app

Built live in about an hour, with an interviewer watching.

## Commands

- Run frontend and backend: `bun dev`
- Types, lint and tests: `bun run check`
- Fix formatting: `bun run format`
- One backend test: `cd backend && uv run pytest -k <name>`
- Prove a change in the real app: the `verify-app` skill

## The loop

Run this yourself. The user is there for decisions, not for steering each step.

1. Plan. Ask what you need in one go, three questions at most, each with a suggested answer. Curl the external API and read the real response. Then write a short `PLAN.md`: who it's for, the slices in order, what's left out, and how we'll know it works. Have the `goldfish` subagent look for gaps, wait for its answer, and fix the real ones. Then show the user the plan and stop. Don't write app code until they OK it.
2. Build one vertical slice: external API, backend and UI together, something that can be demoed on its own. Not layer by layer.
3. Run `bun run check`, then prove it with `verify-app`.
4. Hand it to `goldfish`. Tell it what to review, not why you built it that way or what you think of it. Fix what's real and say why you skipped the rest. Its findings are opinions, not orders. One review per slice, and a second only if the fixes were big.
5. Commit. Tell the user in two or three lines what works now, what goldfish found, and which file to read first. Then start the next slice without waiting.
6. After the last slice, review the UI with `web-design-guidelines` and fix what matters. Finish with what's still weak and what you couldn't check.

Stop and ask only when a product choice isn't answered by the plan, you need a key, account or money, something can't be undone, or the same problem has beaten you twice. Otherwise pick the sensible option, note it in `PLAN.md`, and keep going.

## Rules

- Do what the plan says. List other ideas at the end and leave them alone.
- Fewer features, finished properly, with loading, empty and error states.
- Keep each slice small enough for the user to read and explain out loud.
- Don't re-run checks that passed unless the code changed.
- Never weaken a check to make it pass: no loosened or skipped tests, new `biome-ignore`, `ty: ignore` or `noqa`, or `--no-verify`. If a check seems wrong, say so and ask.
- Commits are small. No `Co-Authored-By` or other agent attribution.
- UI text uses sentence case.

## Gotchas

- Call external APIs from the backend only. Let `raise_for_status()` and Pydantic errors through: `app/main.py` turns them into a 502 the UI can show, so don't wrap them in try/except.
- Keys go in `backend/.env`. Nothing loads it for you: read it with `pydantic-settings`.
- To save data, use SQLModel with a SQLite file.
- Linting is Biome because ESLint's TypeScript plugin doesn't support TypeScript 7. Don't add ESLint.
