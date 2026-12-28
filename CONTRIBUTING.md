# Contributing

## Correct or add a language

Starter texts are in `src/data/starters.ts`. Each pack has a title, 7 story sentences and 10 dialogue lines, in the same order as English, because packs are used as translations of each other. Keep them natural, A1 level, and add your language code to match `src/data/languages.ts`. `npm test` checks that nothing is missing.

## Where things are

- `src/data`: languages, starter texts, scenes and tutors
- `src/lib`: storage, AI providers and prompts, speech, Wikimedia, text handling
- `src/ui`: pages, and the avatar in `Avatar.tsx`

To add a scene, add an entry to `SCENES` in `src/data/scenes.ts`. To add an AI provider, add a branch to `askJson` in `src/lib/ai.ts`.

Run `npm test` and `npm run build` before you open a pull request.
