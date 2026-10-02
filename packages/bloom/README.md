# @journ/bloom

Styled UI library A. Wraps nude primitives with a Tailwind style layer and ships precompiled, prefixed CSS. Sibling of lotus, web only.

No components yet.

## Install

```sh
pnpm add @journ/bloom react react-dom
```

## Usage

Import the stylesheet once, at the root of the app. It is precompiled, so the app does not need Tailwind.

```ts
import '@journ/bloom/styles.css'
```

Utilities and theme variables are prefixed with `bloom` (`bloomex`, `--bloom-*`), so the stylesheet can be loaded next to any other one.
