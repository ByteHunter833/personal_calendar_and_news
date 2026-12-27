# Repository Guidelines

## Project Structure & Module Organization

Start with `prompt.md`, the Russian-language brief for the personal calendar and news dashboard. The repository has no application scaffold yet. Use React, TypeScript, and Vite for the interface and a small Node.js server for public RSS feeds. Keep the UI and README in Russian. The app must run without paid subscriptions or API keys.

Suggested layout for the first implementation

- Group profile, calendar, habits, news, and entertainment components under `src/features/`.
- Keep age calculations, habit tracking, and news ranking in pure functions beside their tests.
- Put RSS fetching and parsing in `server/`, sample feeds in `tests/fixtures/`, and static assets in `public/`. Label any fixture-based news mode clearly in the UI.

## Build, Test, and Development Commands

No package manifest or scripts exist yet. When scaffolding, commit the npm lockfile and configure these commands from the repository root.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install locked dependencies from a clean checkout. |
| `npm run dev` | Start Vite and the RSS server together. |
| `npm test` | Run the unit suite once. |
| `npm run build` | Type-check and build the production app. |

## Coding Style & Naming Conventions

Use two-space indentation, PascalCase for React components (`HabitCalendar.tsx`), and camelCase for functions (`rankNews`). Configure ESLint and Prettier when adding the scaffold. Store habit completions by habit ID and local calendar date (`YYYY-MM-DD`).

## Testing Guidelines

Use Vitest with `*.test.ts` files. Cover birthdays just before and after today, ranking changes after feedback, and independent habit marks on adjacent dates. No coverage percentage is specified.

Before submitting, verify persistence after reload, feedback reset, and partial RSS failure. Confirm that articles from working feeds remain visible. Record actual test and build results.

## Commit & Pull Request Guidelines

There is no commit history yet. Use short, imperative subjects such as `Keep habit marks separate by date`. In each pull request, describe the change, link any related issue, and include verification steps and results. Attach wide and narrow screenshots for UI changes or explain why capture was unavailable.
