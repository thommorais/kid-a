# @journ/reckoner

Eight canvas components for React. Each tries WebGPU first and falls back to WebGL2 when WebGPU is unavailable, initialization fails, or the device is lost. The fallback can replace the canvas element. Use `ChaoticCircles` for both backends in place of the former `ChaoticCirclesWgsl` entry.

For SolidJS 2, use [@journ/reckoner-solid](../reckoner-solid).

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

`create`, `Listener` and `Store` are exported from `@journ/reckoner/store`. The API works with either renderer.

## Art components

| Entry                                  | Component             | Props                      |
| -------------------------------------- | --------------------- | -------------------------- |
| `@journ/reckoner/chaotic-circles`      | `ChaoticCircles`      | `ChaoticCirclesProps`      |
| `@journ/reckoner/mesh-wave`            | `MeshWave`            | `MeshWaveProps`            |
| `@journ/reckoner/molnar-interruptions` | `MolnarInterruptions` | `MolnarInterruptionsProps` |
| `@journ/reckoner/noise-circle`         | `NoiseCircle`         | `NoiseCircleProps`         |
| `@journ/reckoner/orrery`               | `Orrery`              | `OrreryProps`              |
| `@journ/reckoner/sticks`               | `Sticks`              | `SticksProps`              |
| `@journ/reckoner/topographic`          | `Topographic`         | `TopographicProps`         |
| `@journ/reckoner/triangles`            | `Triangles`           | `TrianglesProps`           |

`ChaoticCircles` props: `circles` (83), `noise` (0.205), `seed` (1) and `appearance` (`'light'` draws black lines, `'dark'` draws white ones).

`Triangles` props: `columns` (80), `rows` (50), `chaos` (0.65, how far up the random region reaches), `seed` (1) and `appearance`. Cells are square and the grid is centered in the canvas.

`MeshWave` props: `columns` (100), `rows` (100), `amplitude` (1, wave height), `speed` (1; 0 freezes the wave), `pointSize` (2.5, dot diameter at an 800-pixel canvas height), `connections` (0.3, line opacity from 0 to 1; 0 leaves only dots), `aperture` (1, depth-of-field blur; 0 keeps the whole mesh sharp), `particles` (200, floating specks; 0 disables them), `pull` (1, from 0 to 1, how high the pointer lifts the mesh), `radius` (0.1, the width of the lift, as a share of the mesh width) and `appearance`. A perspective mesh of connected dots laid out as a diamond lattice, lifted by four crossing waves of different lengths, directions and speeds and turning slowly about its vertical axis, fading into the distance with a sharp middle band and softly blurred foreground and background. The mesh rises under the pointer like pulled cloth, and the lift stays where the pointer last left. Floating particles drift at different depths, with their size, speed and bokeh blur following their distance from the camera. `aperture` also controls their blur.

`Sticks` props: `columns` (33), `rows` (33), `radius` (6, in cells, how far the pointer reaches), `pull` (1, from 0 to 1), `scatter` (0.5, from 0 to 1, how far each stick's start angle strays from the field), `seed` and `appearance`. A grid of short lines that follow a vector field and turn and lean toward the pointer. It draws only while the pointer is over it, and the sticks stay pulled toward where the pointer last left.

`MolnarInterruptions` props: `columns` (56), `rows` (52), `interruptions` (0.08, from 0 to 1, the share of strokes left out), `tilt` (0.7, from 0 to 1, the widest angle a stroke strays from horizontal, as a share of a half turn), `length` (1.5, stroke length in cells, so strokes overlap), `seed` and `appearance`. Rows of short strokes that start almost aligned at the top and scatter into a wider spread of angles by the middle of the canvas. Modelled on one reference image.

`NoiseCircle` props: `rings` (32), `noise` (1, how far the rings stray from circles), `seed` and `appearance`. Hairline rings sampled from one 3D simplex noise field, so each ring's shape drifts from its neighbour's. The field moves slowly with time.

`Topographic` props: `levels` (14, how many contour lines), `scale` (1, zoom of the terrain; higher packs in more hills), `seed` and `appearance`. Contour lines of a drifting four-octave noise terrain, every fifth one heavier and the mid-height ones strongest. Hovering raises a hill that stays at the last pointer position when you leave the canvas.

`Orrery` props: `particles` (12000), `eccentricity` (0.25, up to 0.8, the largest orbital eccentricity), `alignment` (0.6, from 0 to 1; how much the long axes of the orbits line up into spiral waves), `gaps` (1, from 0 to 1; the Kirkwood-style gaps cleared at the 3:1, 5:2 and 2:1 resonances with the outer planet), `thickness` (0.55, orbital inclination spread, which gives the disk its volume), `aperture` (1; depth of field, how fast particles blur away from the focal plane, 0 turns it off), `speed` (1), `seed` and `appearance`. Particles on Keplerian orbits around a star, each solved from Kepler's equation every frame, so inner ones circle faster. Drawn in perspective with the focal plane through the star: the near and far sides blur and fade. Drag with the primary mouse button to steer the camera. The view stays at the chosen angle on release while the particles keep orbiting.
