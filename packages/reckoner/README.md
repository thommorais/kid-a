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
| `@journ/reckoner/triangles`       | `Triangles`, `TrianglesProps`           |
| `@journ/reckoner/strands`         | `Strands`, `StrandsProps`               |

`ChaoticCircles` props: `circles` (83), `noise` (0.205), `seed` (1) and `appearance` (`'light'` draws black lines, `'dark'` draws white ones).

`Triangles` props: `columns` (80), `rows` (50), `chaos` (0.65, how far up the random region reaches), `seed` (1) and `appearance`. Cells are square and the grid is centered in the canvas.

`Strands` props: `columns` (44), `rows` (63), `chaos` (0.8, how far the columns bend), `seed` (1), `fadeFrom` (0.8, the share of the height where dots start to fade out; 1 turns the fade off) and `appearance`. A dot grid whose columns bend into strands toward the bottom.
