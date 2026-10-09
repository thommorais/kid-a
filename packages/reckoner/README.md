# @journ/reckoner

WebGL shader art for React. Each art is one canvas component that draws with a small GLSL program. Web only.

## Install

```sh
pnpm add @journ/reckoner react
```

## Usage

```tsx
import { ChaoticCircles } from '@journ/reckoner/chaotic-circles'

function Background() {
	return <ChaoticCircles appearance='dark' className='size-full' />
}
```

The canvas is unstyled and takes its size from CSS, so give it a width and a height. It is `aria-hidden`, it takes every `canvas` prop, and it draws one still frame when the user prefers reduced motion.

| Entry                             | Exports                                 |
| --------------------------------- | --------------------------------------- |
| `@journ/reckoner/chaotic-circles` | `ChaoticCircles`, `ChaoticCirclesProps` |

`ChaoticCircles` props: `circles` (83), `noise` (0.205), `seed` (1) and `appearance` (`'light'` draws black lines, `'dark'` draws white ones).
