# Pokedex

Browse all 1,025 Pokémon, build a team of six, and see exactly where that team is weak.

![Browse page](docs/home.jpg)
![Team analysis](docs/team.jpg)

## Features

- **Browse** with instant filtering by name, type and generation. Filters live in the URL.
- **Search** with keyboard-friendly suggestions (press `/` from anywhere).
- **Details:** artwork and shiny variants, cries, stats, type matchups, evolution line and moves.
- **Team analyzer:** biggest threats, offensive coverage, a full defense chart and suggestions for what to add next.
- **Keeps your team** between visits, and shares it as a link.

## How it works

Built with React 19, React Router and Vite, using data from [PokeAPI](https://pokeapi.co/).

- The type chart is a small local table, so matchup math is instant and unit tested.
- Every Pokémon's types come from 18 type requests, not 1,025 detail requests.
- Responses are cached for the visit, and results are tagged with their request, so a slow reply
  can't overwrite a newer page.
- Suggestions rank type combinations by the threats they resist, the coverage they add and the
  weaknesses they would stack. They don't consider stats or moves.

## Run it

```sh
npm install
npm run dev
```

## Test it

```sh
npm test            # type and team logic
npm run test:e2e    # browser tests with PokeAPI stubbed (needs `npm run dev` running)
```

Pokémon is a trademark of Nintendo, Game Freak and Creatures. This is an unofficial fan project.
