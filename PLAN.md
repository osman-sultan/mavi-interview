# Pokédex plan

For someone who wants to look through every Pokémon, find one by name, or narrow the list down.

## What we checked in the API

- The first 151 Pokémon are all generation 1, so we cover all 1,025.
- The Pokémon list only returns names and URLs. Filtering needs type, generation and evolution stage for every Pokémon up front.
- 18 type calls, 9 generation calls and 541 evolution calls give all of that, in about 2 seconds. No need to fetch 1,025 detail records.
- Evolution chain numbers have gaps, so we follow the URLs from the chain list instead of counting. The type calls also return alternate forms, which we drop (numbers above 1,025), and each type's slot, which sets the badge order.
- Height and weight come in tenths: 7 means 0.7 m, 69 means 6.9 kg.
- Artwork URLs follow the Pokémon number. All 1,025 match.

## How it works

The backend builds one list of all Pokémon on the first request and keeps it in memory until restart. If PokéAPI fails during the build, nothing is kept, the UI shows an error with a retry button, and the next request tries again. Two requests arriving together share one build. At most 30 calls run at once, so a slow connection doesn't time out waiting its turn, and dropped connections are retried twice.

`GET /api/pokemon` searches, filters and pages that list. The frontend never holds more than one page. A page past the end returns the last page. The frontend ignores filter or page values in the URL that don't exist.

## Slices

1. **Browse.** A grid of 24 per page with artwork, number, name and types. Previous, next and page number, with the page kept in the URL. Loading, error and retry states.
2. **Search and filter.** Search by part of a name or by number, ignoring spaces, hyphens and punctuation, so "mr mime" finds Mr. Mime. Accents don't matter either. A number finds exactly that Pokémon: 25, 025 and #025 all give Pikachu only. Typing waits briefly before searching and doesn't fill up the Back button's history. Filter by type, generation and evolution stage, all combinable. Shows a result count, a clear button and an empty state. Filters live in the URL, and changing one returns to page 1.
3. **Details.** Click a card to see height, weight, abilities and base stats, fetched only when opened, by number because some names return a 404. Then its evolution family, if time allows, where clicking a member opens its details. This is the slice to cut if we run short: it wasn't asked for directly.

## Decisions

- Evolution means stage in the family: first, second or third. Pikachu is second, because Pichu comes before it. The 199 Pokémon with no evolutions get their own option, "Does not evolve", so they don't crowd the first stage.
- One choice per filter. A type matches either of a Pokémon's types.
- Artwork comes from the jsDelivr CDN, which serves the same files. GitHub's own file host refused one during testing.
- Names use the species name, so "Deoxys" rather than "deoxys-normal". Hyphens become spaces, with a short list of exceptions such as Ho-Oh, Mr. Mime, Farfetch'd, Flabébé and Nidoran♀.

## Left out

Regional and mega forms, favourites, team building, accounts, a database, and refreshing the list without a restart.

## How we'll know it works

- Backend tests use a fake PokéAPI: paging, search, each filter, filters combined, no results, name exceptions, and a failed build that recovers on the next request.
- In the real app: 1,025 total, last page ends at Pecharunt, generation 1 gives 151, first stage gives 341, third gives 121, "Does not evolve" gives 199, and a filtered URL survives a reload.
