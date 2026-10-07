# @journ/playground

Private Ladle app that renders bloom and lotus side by side, to compare the two style layers over the same nude primitives. Not published.

## Usage

```sh
pnpm playground
```

## Stories

`src/lotus` and `src/bloom` hold the same stories, one folder per library: a story per component and one per screen, the screens ported from the journ pages of the reckoner site:

| Story      | Shows                                                                     |
| ---------- | ------------------------------------------------------------------------- |
| Home       | Mobile home: cards, messages, composer, toast                             |
| Revenue    | Cards with stats, chips and a pill select                                 |
| Reports    | Cards, chips, composer and a drawer                                       |
| Categories | The card stack                                                            |
| Schedule   | The drawer pickers                                                        |
| Components | Every component, one card each. Has a `locale` control                    |
| Web        | Desktop layout: sidebar, breadcrumbs, form fields, data table, pagination |

- In each folder, `pages` are the screens and `demos` the stateful pieces they use.
- `.ladle/components.tsx` wraps every story with the theme toggle and toast provider of the story's library, both libraries' fonts and `src/styles.css`.
- `src/styles.css` runs Tailwind over the lotus and bloom sources and the stories, so class changes in either hot reload.
- Links between screens point at the other stories (`?story=lotus--<name>`, `?story=bloom--<name>`).

- `src/lozenge` holds the `@journ/lozenge` icon story. `pnpm --filter @journ/playground icons` rebuilds `public/icons/sprite.svg` and `src/lozenge.gen.ts` from `lozenge.config.json` and the SVG files in `icons`.

bloom has the same components as lotus under a Midday-inspired look, so each story exists once per library.
