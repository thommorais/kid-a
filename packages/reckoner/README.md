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

| Entry                                             | Exports                                                           |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| `@journ/reckoner/chaotic-circles`                 | `ChaoticCircles`, `ChaoticCirclesProps`                           |
| `@journ/reckoner/chaotic-circles-wgsl`            | `ChaoticCirclesWgsl`, `ChaoticCirclesWgslProps`                   |
| `@journ/reckoner/triangles`                       | `Triangles`, `TrianglesProps`                                     |
| `@journ/reckoner/strands`                         | `Strands`, `StrandsProps`                                         |
| `@journ/reckoner/sticks`                          | `Sticks`, `SticksProps`                                           |
| `@journ/reckoner/hidden-squares`                  | `HiddenSquares`, `HiddenSquaresProps`                             |
| `@journ/reckoner/molnar-interruptions`            | `MolnarInterruptions`, `MolnarInterruptionsProps`                 |
| `@journ/reckoner/molnar-quadrilaterals`           | `MolnarQuadrilaterals`, `MolnarQuadrilateralsProps`               |
| `@journ/reckoner/molnar-hommage-a-durer`          | `MolnarHommageADurer`, `MolnarHommageADurerProps`                 |
| `@journ/reckoner/molnar-parallel-strokes`         | `MolnarParallelStrokes`, `MolnarParallelStrokesProps`             |
| `@journ/reckoner/molnar-squares-in-two-positions` | `MolnarSquaresInTwoPositions`, `MolnarSquaresInTwoPositionsProps` |
| `@journ/reckoner/molnar-displaced-squares`        | `MolnarDisplacedSquares`, `MolnarDisplacedSquaresProps`           |
| `@journ/reckoner/molnar-triangle-pairs`           | `MolnarTrianglePairs`, `MolnarTrianglePairsProps`                 |
| `@journ/reckoner/molnar-disorder-grid`            | `MolnarDisorderGrid`, `MolnarDisorderGridProps`                   |
| `@journ/reckoner/molnar-concentric-spiral`        | `MolnarConcentricSpiral`, `MolnarConcentricSpiralProps`           |
| `@journ/reckoner/molnar-radial-distribution`      | `MolnarRadialDistribution`, `MolnarRadialDistributionProps`       |
| `@journ/reckoner/molnar-arrows`                   | `MolnarArrows`, `MolnarArrowsProps`                               |
| `@journ/reckoner/molnar-squares-gradient`         | `MolnarSquaresGradient`, `MolnarSquaresGradientProps`             |
| `@journ/reckoner/noise-circle`                    | `NoiseCircle`, `NoiseCircleProps`                                 |
| `@journ/reckoner/topographic`                     | `Topographic`, `TopographicProps`                                 |
| `@journ/reckoner/painted-strata`                  | `PaintedStrata`, `PaintedStrataProps`                             |
| `@journ/reckoner/hologram-glitch`                 | `HologramGlitch`, `HologramGlitchProps`                           |

`ChaoticCircles` props: `circles` (83), `noise` (0.205), `seed` (1) and `appearance` (`'light'` draws black lines, `'dark'` draws white ones).

`Triangles` props: `columns` (80), `rows` (50), `chaos` (0.65, how far up the random region reaches), `seed` (1) and `appearance`. Cells are square and the grid is centered in the canvas.

`Strands` props: `columns` (44), `rows` (63), `chaos` (0.8, how far the columns bend), `seed` (1), `fadeFrom` (0.8, the share of the height where dots start to fade out; 1 turns the fade off) and `appearance`. A dot grid whose columns bend into strands toward the bottom.

`Sticks` props: `columns` (33), `rows` (33), `radius` (6, in cells, how far the pointer reaches), `pull` (1, from 0 to 1), `scatter` (0.5, from 0 to 1, how far each stick's start angle strays from the field), `seed` and `appearance`. A grid of short lines that follow a vector field and turn and lean toward the pointer. It draws only while the pointer is over it, and the sticks stay pulled toward where the pointer last left.

`HiddenSquares` props: `columns` (17), `rows` (17), `smallest` (0.25, the smallest square as a share of its cell), `largest` (0.92, the largest square as a share of its cell; above 1 the squares overlap), `seed`, `wave` (false; when true each layer of the size field slides in its own direction, picked by `seed`, so the large and small regions travel and reshape) and `appearance`. A grid of squares whose sizes follow a slowly drifting smooth field.

`MolnarInterruptions` props: `columns` (48), `rows` (48), `interruptions` (0.22, from 0 to 1, the share of segments left out), `tilt` (0.08, from 0 to 1, how far each segment strays from horizontal), `seed` and `appearance`. Rows of horizontal line segments with random gaps and a slight tilt per segment, after Vera Molnár's _Interruptions_. This is my reading of the piece, not a reproduction of its exact rules.

`MolnarQuadrilaterals` props: `columns` (5), `rows` (5), `levels` (4, how many nested quadrilaterals per cell), `disorder` (0.12, how far each corner strays from its square, as a share of the cell), `seed` and `appearance`. Nested quadrilaterals shrinking toward the center of each cell with every corner displaced at random, after Vera Molnár's _Structures de quadrilatères_. This is my reading of the piece, not a reproduction of its exact rules.

`MolnarHommageADurer` props: `columns` (14), `rows` (16), `points` (12, vertices of each cell's polyline), `spread` (0.8, how far the points stray from the cell center, as a share of the cell), `seed` and `appearance`. A grid in which every cell holds one scribbled polyline through random points, after Vera Molnár's _Hommage à Dürer_. Modelled on one reference image of the piece, drawn in ink instead of red.

`MolnarParallelStrokes` props: `columns` (8), `rows` (8), `strokes` (7, parallel lines per cell) and `seed` and `appearance`. A grid in which each cell holds a bundle of evenly spaced parallel strokes, and the bundle's direction is random per cell. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarSquaresInTwoPositions` props: `columns` (12), `rows` (12), `angle` (20, in degrees, the turn of the second position), `share` (0.5, from 0 to 1, the share of squares in that second position), `seed` and `appearance`. A grid of square outlines where each square sits in one of two positions, upright or turned. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarDisplacedSquares` props: `columns` (12), `rows` (12), `size` (0.6, the square side as a share of the cell), `displacement` (0.3, how far each square strays from its cell center, as a share of the cell), `seed` and `appearance`. A grid of square outlines, each shifted at random off its cell center. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarTrianglePairs` props: `columns` (10), `rows` (10), `size` (0.8, the circumradius as a share of half a cell), `scatter` (0.5, from 0 to 1, how far each pair's rotation strays from upright), `seed` and `appearance`. A grid in which each cell holds two triangle outlines, the second the first turned half a revolution about the cell center. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarDisorderGrid` props: `columns` (14), `rows` (14), `disorder` (1.2, how far the grid nodes stray at the right edge, in cells; it grows linearly from zero at the left edge), `seed` and `appearance`. A square grid whose nodes are displaced more the further right they are, so it passes from order to disorder. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarConcentricSpiral` props: `turns` (8, revolutions from the center out), `wobble` (0.1, how far each point strays along the radius, as a share of its radius), `seed` and `appearance`. One hairline spiral from the canvas center to the edge. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarRadialDistribution` props: `rays` (160, how many radial strokes), `inner` (0.12, from 0 to 1, the radius inside which no stroke runs, as a share of the outer radius), `seed` and `appearance`. Radial strokes around the canvas center, each at a random angle and spanning a random stretch of the radius. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarArrows` props: `columns` (12), `rows` (12), `scatter` (1, from 0 to 1, how far each arrow strays from pointing right; 1 allows any direction), `head` (0.3, the arrow head length as a share of the cell), `seed` and `appearance`. A grid of arrows, each a shaft with a two-stroke head. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarSquaresGradient` props: `columns` (16), `rows` (16), `smallest` (0.1, the square side at the right edge as a share of the cell), `largest` (0.9, the square side at the left edge as a share of the cell), `seed` and `appearance`. A grid of square outlines that shrink steadily from left to right. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`NoiseCircle` props: `rings` (32), `noise` (1, how far the rings stray from circles), `seed` and `appearance`. Hairline rings sampled from one 3D simplex noise field, so each ring's shape drifts from its neighbour's. The field moves slowly with time.

`Topographic` props: `levels` (14, how many contour lines), `scale` (1, zoom of the terrain; higher packs in more hills), `seed` and `appearance`. Contour lines of a drifting four-octave noise terrain, every fifth one heavier and the mid-height ones strongest. The pointer raises a hill under it.

`PaintedStrata` props: `layers` (16, from 1 to 24), `speed` (0.5, how fast the folds move), `seed` and `appearance`. Opaque grayscale sedimentary layers with paper grain, folded by a slowly moving noise warp. `'dark'` inverts the values. The pointer shifts deeper layers further than shallow ones.

`HologramGlitch` props: `glitch` (1, how hard the bursts hit; 0 turns them off), `scanSpeed` (1), `seed` and `appearance`. Opaque grayscale holographic blobs under scanlines, with chromatic separation. Calm stretches alternate with bursts of torn rows, mosaic and negative blocks, jumping frames and static. `'dark'` inverts the values. The glitch is strongest around the pointer. It is the heaviest art here, with about sixty noise lookups per pixel, so size the canvas accordingly.

`ChaoticCirclesWgsl` takes the same props as `ChaoticCircles` and draws the same picture with a WGSL shader on WebGPU. It draws nothing where WebGPU is unavailable, so it has no WebGL fallback.

`Orrery` props: `particles` (12000), `eccentricity` (0.25, up to 0.8, the largest orbital eccentricity), `alignment` (0.6, from 0 to 1; how much the long axes of the orbits line up into spiral waves), `gaps` (1, from 0 to 1; the Kirkwood-style gaps cleared at the 3:1, 5:2 and 2:1 resonances with the outer planet), `thickness` (0.55, orbital inclination spread, which gives the disk its volume), `aperture` (1; depth of field, how fast particles blur away from the focal plane, 0 turns it off), `speed` (1), `seed` and `appearance`. Particles on Keplerian orbits around a star, each solved from Kepler's equation every frame, so inner ones circle faster. Drawn in perspective with the focal plane through the star: the near and far sides blur and fade, and the camera sways slowly. The pointer steers the view.
