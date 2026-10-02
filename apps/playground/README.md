# @journ/playground

Private Ladle app that renders bloom and lotus side by side, to compare the two style layers over the same nude primitives. Not published.

## Usage

```sh
pnpm playground
```

## Stories

`src/lotus.stories.tsx` holds one story per screen, ported from the journ pages of the reckoner site:

| Story      | Shows                                                                     |
| ---------- | ------------------------------------------------------------------------- |
| Home       | Mobile home: cards, messages, composer, toast                             |
| Revenue    | Cards with stats, chips and a pill select                                 |
| Reports    | Cards, chips, composer and a drawer                                       |
| Categories | The card stack                                                            |
| Schedule   | The drawer pickers                                                        |
| Components | Every component, one card each. Has a `locale` control                    |
| Web        | Desktop layout: sidebar, breadcrumbs, form fields, data table, pagination |

- `src/pages` are the screens, `src/demos` the stateful pieces they use.
- `.ladle/components.tsx` wraps every story with the theme toggle, the toast provider, the display font and `src/styles.css`.
- `src/styles.css` runs Tailwind over the lotus sources and the stories, so class changes in lotus hot reload.
- Links between screens point at the other stories (`?story=lotus--<name>`).

bloom has no components yet, so there is nothing to compare side by side.
