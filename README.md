# Pokédex

Browse all 1,025 Pokémon, search by name or number, and filter by type, generation and evolution stage. Click one for its stats, abilities and evolution family. Data comes from [PokéAPI](https://pokeapi.co).

Next.js and shadcn/ui in `frontend/`, FastAPI in `backend/`.

## Run it

Needs [bun](https://bun.sh) and [uv](https://docs.astral.sh/uv/). No API keys.

```bash
bun run setup
bun dev
```

App: http://localhost:3000. API docs: http://localhost:8000/docs.

`bun run check` runs types, lint and tests. `bun run build` does a production build of the frontend.

## How it works

- PokéAPI's Pokémon list only has names and URLs, so it can't be filtered. On the first request the backend combines the type, generation and evolution data into one list, which takes a few seconds, then keeps it in memory until it restarts.
- `GET /api/pokemon` searches, filters and pages that list. `GET /api/pokemon/{id}` fetches one Pokémon's details when you open it.
- Filters and the page number live in the URL, so a view can be reloaded or shared.

Start reading at `backend/app/pokedex.py`, then `frontend/components/pokedex.tsx`. [PLAN.md](PLAN.md) has the decisions and what was left out.

## Known limits

- Evolution families are grouped by stage, so branching ones such as Wurmple's don't show which Pokémon becomes which.
- A single Pokémon's details don't have their own URL.
- Regional and mega forms aren't included.

## Where the setup comes from

- pstack (Lauren Tan): the `architect` skill, a scripted way to drive the real app (`verify-app`), lint rules and hooks instead of reminders.
- Matt Pocock: the `prototype`, `grilling` and `diagnosing-bugs` skills.
- Addy Osmani: thin slices, stated assumptions, checking outside data where it enters.
- Official skills from shadcn/ui, FastAPI and Vercel.

Works with Claude Code and Antigravity (Gemini). Both read `AGENTS.md`, the same skills and the same stop hook.
