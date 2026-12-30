# @journ/reckoner-solid

Eight shader animations for SolidJS 2. Each renders a single unstyled canvas and tries WebGPU first. If the adapter, device, or pipeline is unavailable or the device is lost, the component switches to WebGL2. This can replace the canvas element.

```sh
pnpm add @journ/reckoner-solid solid-js@^2 @solidjs/web@^2
```

Use a SolidJS 2 compiler that processes the package's preserved JSX. Set the canvas size with CSS. Pass reactive props to change settings while keeping the renderer alive.

```tsx
import { createSignal } from 'solid-js'
import { ChaoticCircles } from '@journ/reckoner-solid/chaotic-circles'

function Background() {
	const [noise, setNoise] = createSignal(0.205)
	return (
		<>
			<ChaoticCircles noise={noise()} style={{ width: '100%', height: '400px' }} />
			<label>
				Noise
				<input
					type='range'
					min={0}
					max={1}
					step={0.005}
					value={noise()}
					onInput={event => setNoise(event.currentTarget.valueAsNumber)}
				/>
			</label>
		</>
	)
}
```

Each component accepts Solid canvas attributes, including `class`, `style` and `ref`. The canvas is hidden from assistive technology by default. Playback pauses offscreen and respects reduced motion. A settings change still redraws a static frame.

## Components

Import any component and its props type from the package root or the corresponding entry below.

| Entry                                        | Component             | Props                      |
| -------------------------------------------- | --------------------- | -------------------------- |
| `@journ/reckoner-solid/chaotic-circles`      | `ChaoticCircles`      | `ChaoticCirclesProps`      |
| `@journ/reckoner-solid/mesh-wave`            | `MeshWave`            | `MeshWaveProps`            |
| `@journ/reckoner-solid/molnar-interruptions` | `MolnarInterruptions` | `MolnarInterruptionsProps` |
| `@journ/reckoner-solid/noise-circle`         | `NoiseCircle`         | `NoiseCircleProps`         |
| `@journ/reckoner-solid/orrery`               | `Orrery`              | `OrreryProps`              |
| `@journ/reckoner-solid/sticks`               | `Sticks`              | `SticksProps`              |
| `@journ/reckoner-solid/topographic`          | `Topographic`         | `TopographicProps`         |
| `@journ/reckoner-solid/triangles`            | `Triangles`           | `TrianglesProps`           |

## Your own art

`@journ/reckoner-solid/create-art-component` turns any `Art` from `@journ/reckoner-core` into a component with the same behavior as the built-in ones.

```tsx
import type { Art } from '@journ/reckoner-core'
import { createArtComponent } from '@journ/reckoner-solid/create-art-component'

const Fire = createArtComponent(fireArt satisfies Art<FireSettings>)
```

The [animation settings and defaults](../reckoner/README.md#art-components) are shared with React. For imperative updates, an optional `store` can supply `getState()` and `subscribe(listener)`. The subscription must return a cleanup function. Store values take priority over props, followed by defaults.
