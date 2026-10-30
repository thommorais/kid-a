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

## Live controls without React renders

Every art component accepts a `store`. Use `create` to keep settings outside React, then update them from sliders, pointer handlers or an animation system. The canvas subscribes directly, so these updates do not render React or recreate its GPU resources.

```tsx
import { useState } from 'react'
import { ChaoticCircles } from '@journ/reckoner/chaotic-circles'
import { create } from '@journ/reckoner/store'

function LiveArt() {
	const [art] = useState(() => create({ noise: 0.205, circles: 83 }))

	return (
		<>
			<ChaoticCircles store={art} style={{ width: '100%', height: 400 }} />
			<label>
				Noise
				<input
					type='range'
					min={0}
					max={1}
					step={0.005}
					defaultValue={art.getState().noise}
					onChange={event => art.setState('noise', event.currentTarget.valueAsNumber)}
				/>
			</label>
			<button onClick={() => art.assign({ noise: 0.4, circles: 120 })}>Change both</button>
		</>
	)
}
```

- Store values override the matching component props. Omitted or `undefined` settings fall back to the props, then the art's defaults. Stores contain art settings; canvas attributes such as `className` remain props.
- Create the store once per instance with `useState`, as above. Share a store between canvases when they should move together. For settings such as `appearance`, provide a union type when creating the store: `create<{ appearance: 'light' | 'dark' }>({ appearance: 'light' })`.
- `setState(key, value)` and `assign(partial)` update synchronously. Unchanged values do not notify. `assign` applies every value before notifying subscribers for each changed key.
- GPU changes are applied together on the next animation frame. Static and reduced-motion art redraw once when updated; hidden canvases defer changes until visible. Regular setting props also update the existing renderer.
- `getState()` returns a live, shallow, readonly view for imperative reads. Use `setState` or `assign` to write; mutating the view or nested objects bypasses notifications.
- Calling the store as a hook, `const { noise } = art()`, opts that React component into updates for the keys it reads. A consumer remains subscribed to keys it has read during its lifetime. Proxy property assignments also write to the store; use them in event handlers, never during render.
- `subscribe((state, key) => { ... })` observes writes outside React and returns an unsubscribe function. The canvas manages its own subscription and releases it on unmount or store replacement.

`create`, `Listener` and `Store` are exported from `@journ/reckoner/store`. The API works with both WebGL and WebGPU art.

## Art components

| Entry                                             | Exports                                                           |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| `@journ/reckoner/chaotic-circles`                 | `ChaoticCircles`, `ChaoticCirclesProps`                           |
| `@journ/reckoner/chaotic-circles-wgsl`            | `ChaoticCirclesWgsl`, `ChaoticCirclesWgslProps`                   |
| `@journ/reckoner/triangles`                       | `Triangles`, `TrianglesProps`                                     |
| `@journ/reckoner/strands`                         | `Strands`, `StrandsProps`                                         |
| `@journ/reckoner/mesh-wave`                       | `MeshWave`, `MeshWaveProps`                                       |
| `@journ/reckoner/sticks`                          | `Sticks`, `SticksProps`                                           |
| `@journ/reckoner/hidden-squares`                  | `HiddenSquares`, `HiddenSquaresProps`                             |
| `@journ/reckoner/molnar-interruptions`            | `MolnarInterruptions`, `MolnarInterruptionsProps`                 |
| `@journ/reckoner/molnar-quadrilaterals`           | `MolnarQuadrilaterals`, `MolnarQuadrilateralsProps`               |
| `@journ/reckoner/molnar-hommage-a-durer`          | `MolnarHommageADurer`, `MolnarHommageADurerProps`                 |
| `@journ/reckoner/molnar-squares-in-two-positions` | `MolnarSquaresInTwoPositions`, `MolnarSquaresInTwoPositionsProps` |
| `@journ/reckoner/molnar-displaced-squares`        | `MolnarDisplacedSquares`, `MolnarDisplacedSquaresProps`           |
| `@journ/reckoner/molnar-disorder-grid`            | `MolnarDisorderGrid`, `MolnarDisorderGridProps`                   |
| `@journ/reckoner/molnar-radial-distribution`      | `MolnarRadialDistribution`, `MolnarRadialDistributionProps`       |
| `@journ/reckoner/molnar-lettres-de-ma-mere`       | `MolnarLettresDeMaMere`, `MolnarLettresDeMaMereProps`             |
| `@journ/reckoner/molnar-square-puzzle`            | `MolnarSquarePuzzle`, `MolnarSquarePuzzleProps`                   |
| `@journ/reckoner/molnar-grids-of-circles`         | `MolnarGridsOfCircles`, `MolnarGridsOfCirclesProps`               |
| `@journ/reckoner/molnar-sixteen-elements`         | `MolnarSixteenElements`, `MolnarSixteenElementsProps`             |
| `@journ/reckoner/noise-circle`                    | `NoiseCircle`, `NoiseCircleProps`                                 |
| `@journ/reckoner/topographic`                     | `Topographic`, `TopographicProps`                                 |
| `@journ/reckoner/painted-strata`                  | `PaintedStrata`, `PaintedStrataProps`                             |
| `@journ/reckoner/hologram-glitch`                 | `HologramGlitch`, `HologramGlitchProps`                           |

`ChaoticCircles` props: `circles` (83), `noise` (0.205), `seed` (1) and `appearance` (`'light'` draws black lines, `'dark'` draws white ones).

`Triangles` props: `columns` (80), `rows` (50), `chaos` (0.65, how far up the random region reaches), `seed` (1) and `appearance`. Cells are square and the grid is centered in the canvas.

`Strands` props: `columns` (44), `rows` (63), `chaos` (0.8, how far the columns bend), `seed` (1), `fadeFrom` (0.8, the share of the height where dots start to fade out; 1 turns the fade off) and `appearance`. A dot grid whose columns bend into strands toward the bottom.

`MeshWave` props: `columns` (100), `rows` (100), `amplitude` (1, wave height), `speed` (1; 0 freezes the wave), `pointSize` (2.5, dot diameter at an 800-pixel canvas height), `connections` (0.3, line opacity from 0 to 1; 0 leaves only dots), `aperture` (1, depth-of-field blur; 0 keeps the whole mesh sharp), `particles` (200, floating specks; 0 disables them), `pull` (1, from 0 to 1, how high the pointer lifts the mesh), `radius` (0.1, the width of the lift, as a share of the mesh width) and `appearance`. A perspective mesh of connected dots laid out as a diamond lattice, lifted by four crossing waves of different lengths, directions and speeds and turning slowly about its vertical axis, fading into the distance with a sharp middle band and softly blurred foreground and background. The mesh rises under the pointer like pulled cloth, and the lift stays where the pointer last left. Floating particles drift at different depths, with their size, speed and bokeh blur following their distance from the camera. `aperture` also controls their blur.

`Sticks` props: `columns` (33), `rows` (33), `radius` (6, in cells, how far the pointer reaches), `pull` (1, from 0 to 1), `scatter` (0.5, from 0 to 1, how far each stick's start angle strays from the field), `seed` and `appearance`. A grid of short lines that follow a vector field and turn and lean toward the pointer. It draws only while the pointer is over it, and the sticks stay pulled toward where the pointer last left.

`HiddenSquares` props: `columns` (17), `rows` (17), `smallest` (0.25, the smallest square as a share of its cell), `largest` (0.92, the largest square as a share of its cell; above 1 the squares overlap), `seed`, `wave` (false; when true each layer of the size field slides in its own direction, picked by `seed`, so the large and small regions travel and reshape) and `appearance`. A grid of squares whose sizes follow a slowly drifting smooth field.

`MolnarInterruptions` props: `columns` (56), `rows` (52), `interruptions` (0.08, from 0 to 1, the share of strokes left out), `tilt` (0.7, from 0 to 1, the widest angle a stroke strays from horizontal, as a share of a half turn), `length` (1.5, stroke length in cells, so strokes overlap), `seed` and `appearance`. Rows of short strokes that start almost aligned at the top and scatter into a wider spread of angles by the middle of the canvas. Modelled on one reference image.

`MolnarQuadrilaterals` props: `columns` (5), `rows` (5), `levels` (4, how many nested quadrilaterals per cell), `disorder` (0.12, how far each corner strays from its square, as a share of the cell), `seed` and `appearance`. Nested quadrilaterals shrinking toward the center of each cell with every corner displaced at random, after Vera Molnár's _Structures de quadrilatères_. This is my reading of the piece, not a reproduction of its exact rules.

`MolnarHommageADurer` props: `columns` (14), `rows` (16), `points` (12, vertices of each cell's polyline), `spread` (0.8, how far the points stray from the cell center, as a share of the cell), `seed` and `appearance`. A grid in which every cell holds one scribbled polyline through random points, after Vera Molnár's _Hommage à Dürer_. Modelled on one reference image of the piece, drawn in ink instead of red.

`MolnarSquaresInTwoPositions` props: `columns` (25), `rows` (25), `size` (0.62, the square side as a share of the cell), `angle` (45, in degrees, the turn of the second position), `share` (0.5, from 0 to 1, roughly the share of squares in that second position), `seed` and `appearance`. A grid of filled squares, each upright or turned. The turned ones gather in patches, with some scatter inside the patches, so the grid reads as areas of diamonds and areas of squares. Modelled on one reference image.

`MolnarDisplacedSquares` props: `columns` (11), `rows` (10), `density` (0.8, from 0 to 1, the share of cells that hold a square), `smallest` (0.1) and `largest` (0.9, the square side range as a share of the cell; sizes skew toward the small end), `displacement` (0.3, how far each square strays from its cell center, as a share of the cell), `seed` and `appearance`. A loose grid of square outlines of mixed sizes, some cells empty and some squares overlapping. Modelled on one reference image.

`MolnarDisorderGrid` props: `columns` (14), `rows` (14), `disorder` (1.2, how far the grid nodes stray at the right edge, in cells; it grows linearly from zero at the left edge), `seed` and `appearance`. A square grid whose nodes are displaced more the further right they are, so it passes from order to disorder. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarRadialDistribution` props: `rays` (160, how many radial strokes), `inner` (0.12, from 0 to 1, the radius inside which no stroke runs, as a share of the outer radius), `seed` and `appearance`. Radial strokes around the canvas center, each at a random angle and spanning a random stretch of the radius. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarLettresDeMaMere` props: `columns` (30), `rows` (12), `points` (6, vertices of each glyph), `slant` (0.4, how far the strokes lean sideways), `seed` and `appearance`. Rows of small glyph-like scribbles, each a short polyline through random points in a narrow box, so the grid reads as lines of handwriting. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarSquarePuzzle` props: `columns` (8), `rows` (8), `shift` (0.1, how far each piece strays from its place, as a share of the cell), `seed` and `appearance`. A grid of squares, each cut into four quarter squares that are shifted at random, like a puzzle that does not quite fit. After Vera Molnár's piece of that name, from the title alone: this is my reading, not a reproduction of its rules.

`MolnarGridsOfCircles` props: `columns` (12), `rows` (12), `rings` (7, the most rings a cell holds), `variation` (0.6, from 0 to 1, how far the ring count differs from cell to cell; 0 gives every cell `rings` rings), `seed` and `appearance`. A grid of cells, each holding nested rounded-square rings with random stroke weight and opacity. Modelled on one reference image, drawn in ink on a transparent canvas.

`MolnarSixteenElements` props: `columns` (4), `rows` (4), `size` (0.78, the element side as a share of the cell), `second` (0.55, from 0 to 1, the opacity of the second tone relative to the first), `seed` and `appearance`. A grid of U-shaped blocks, each turned to one of four orientations and set in one of two tones, picked at random. Modelled on one reference image, whose two colors become two opacities of one ink here.

`NoiseCircle` props: `rings` (32), `noise` (1, how far the rings stray from circles), `seed` and `appearance`. Hairline rings sampled from one 3D simplex noise field, so each ring's shape drifts from its neighbour's. The field moves slowly with time.

`Topographic` props: `levels` (14, how many contour lines), `scale` (1, zoom of the terrain; higher packs in more hills), `seed` and `appearance`. Contour lines of a drifting four-octave noise terrain, every fifth one heavier and the mid-height ones strongest. The pointer raises a hill under it.

`PaintedStrata` props: `layers` (16, from 1 to 24), `speed` (0.5, how fast the folds move), `seed` and `appearance`. Opaque grayscale sedimentary layers with paper grain, folded by a slowly moving noise warp. `'dark'` inverts the values. The pointer shifts deeper layers further than shallow ones.

`HologramGlitch` props: `glitch` (1, how hard the bursts hit; 0 turns them off), `scanSpeed` (1), `seed` and `appearance`. Opaque grayscale holographic blobs under scanlines, with chromatic separation. Calm stretches alternate with bursts of torn rows, mosaic and negative blocks, jumping frames and static. `'dark'` inverts the values. The glitch is strongest around the pointer. It is the heaviest art here, with about sixty noise lookups per pixel, so size the canvas accordingly.

`ChaoticCirclesWgsl` takes the same props as `ChaoticCircles` and draws the same picture with a WGSL shader on WebGPU. It draws nothing where WebGPU is unavailable, so it has no WebGL fallback.

`Orrery` props: `particles` (12000), `eccentricity` (0.25, up to 0.8, the largest orbital eccentricity), `alignment` (0.6, from 0 to 1; how much the long axes of the orbits line up into spiral waves), `gaps` (1, from 0 to 1; the Kirkwood-style gaps cleared at the 3:1, 5:2 and 2:1 resonances with the outer planet), `thickness` (0.55, orbital inclination spread, which gives the disk its volume), `aperture` (1; depth of field, how fast particles blur away from the focal plane, 0 turns it off), `speed` (1), `seed` and `appearance`. Particles on Keplerian orbits around a star, each solved from Kepler's equation every frame, so inner ones circle faster. Drawn in perspective with the focal plane through the star: the near and far sides blur and fade, and the camera sways slowly. The pointer steers the view.
