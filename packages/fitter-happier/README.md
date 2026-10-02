# @journ/fitter-happier

Pure TypeScript utilities with zero dependencies. No React, no DOM, so they run anywhere: browser, React Native, Node and Wails webviews.

## Install

```sh
pnpm add @journ/fitter-happier
```

## Usage

```ts
import { clamp, debounce, formatDuration, parseDate, parseLocalizedNumber } from '@journ/fitter-happier'

clamp(42, 0, 10) // 10
parseLocalizedNumber('R$ 1.234,56', 'pt-BR') // 1234.56
parseDate('15/01/2024', 'pt-BR') // Date for 2024-01-15
formatDuration(150) // "2h 30m"

const save = debounce((text: string) => console.log(text), 300)
save('a')
save('b') // logs "b" once, 300ms later
save.cancel()
```

| Entry                              | Exports                                                   |
| ---------------------------------- | --------------------------------------------------------- |
| `@journ/fitter-happier/clamp`      | `clamp`                                                   |
| `@journ/fitter-happier/debounce`   | `debounce`                                                |
| `@journ/fitter-happier/number`     | `parseNumber`, `parseLocalizedNumber`, `formatPlain`      |
| `@journ/fitter-happier/parse-date` | `parseDate`, `formatDate`, `datePlaceholder`, `dateOrder` |
| `@journ/fitter-happier/month`      | `startOfMonth`, `addMonths`, `formatMonthYear`            |
| `@journ/fitter-happier/time`       | `minutesBetween`, `formatDuration`                        |
