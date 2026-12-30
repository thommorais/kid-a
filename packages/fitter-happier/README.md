# @journ/fitter-happier

Pure TypeScript utilities with zero dependencies. No React, no DOM, so they run anywhere: browser, React Native, Node and Wails webviews.

## Install

```sh
pnpm add @journ/fitter-happier
```

## Usage

```ts
import { clamp } from '@journ/fitter-happier/clamp'
import { debounce } from '@journ/fitter-happier/debounce'
import { parseLocalizedNumber } from '@journ/fitter-happier/number'
import { parseDate } from '@journ/fitter-happier/parse-date'
import { formatDuration } from '@journ/fitter-happier/time'

clamp(42, 0, 10) // 10
parseLocalizedNumber('R$ 1.234,56', 'pt-BR') // 1234.56
parseDate('15/01/2024', 'pt-BR') // Date for 2024-01-15
formatDuration(150) // "2h 30m"

const save = debounce((text: string) => console.log(text), 300)
save('a')
save('b') // logs "b" once, 300ms later
save.cancel()
```

| Entry                                | Exports                                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------------------------- |
| `@journ/fitter-happier/clamp`        | `clamp`                                                                                   |
| `@journ/fitter-happier/debounce`     | `debounce`                                                                                |
| `@journ/fitter-happier/number`       | `parseNumber`, `parseLocalizedNumber`, `formatPlain`                                      |
| `@journ/fitter-happier/parse-date`   | `parseDate`, `formatDate`, `datePlaceholder`, `dateOrder`                                 |
| `@journ/fitter-happier/month`        | `startOfMonth`, `addMonths`, `formatMonthYear`                                            |
| `@journ/fitter-happier/time`         | `minutesBetween`, `formatDuration`                                                        |
| `@journ/fitter-happier/safe-return`  | `ok`, `err`, `errorToSafe`, `safeSync`, `safeAsync`, `safe`, `map`, `flatMap`, `unwrapOr` |
| `@journ/fitter-happier/try-catch`    | `tryCatch`, `tryCatchSync`, `errorToResponse`                                             |
| `@journ/fitter-happier/toast-store`  | `createToastStore`                                                                        |
| `@journ/fitter-happier/toast-timer`  | `createToastTimer`                                                                        |
| `@journ/fitter-happier/toast-layout` | `listStyle`, `toastStyle`, `stackOffset`, `viewportOffsets`, swipe helpers                |
| `@journ/fitter-happier/tailwind`     | `mergeClasses`, `recipe`                                                                  |

### Tailwind classes

Bloom Solid and Lotus Solid share `recipe` for typed variants and `mergeClasses` for caller overrides.
The helpers support the utility groups used by these themes. They preserve unrecognized classes and do not read Tailwind configuration or plugin rules.
When adding a utility family, cover its conflicts and the classes it should coexist with in `tailwind.test.ts`.

```ts
import { mergeClasses } from '@journ/fitter-happier/tailwind'

mergeClasses('px-3 sm:px-4', ['px-6', { 'sm:px-8': true }]) // 'px-6 sm:px-8'
```
