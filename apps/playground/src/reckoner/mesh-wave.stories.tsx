import { MeshWave } from '@journ/reckoner/mesh-wave'
import type { ComponentProps } from 'react'

type PlaygroundProps = Required<
	Pick<
		ComponentProps<typeof MeshWave>,
		| 'appearance'
		| 'columns'
		| 'rows'
		| 'amplitude'
		| 'speed'
		| 'pointSize'
		| 'connections'
		| 'aperture'
		| 'particles'
		| 'pull'
		| 'radius'
	>
>

export const Playground = (props: PlaygroundProps) => (
	<div
		style={{ height: '100dvh', overflow: 'hidden', background: props.appearance === 'dark' ? '#0b0b0f' : '#ffffff' }}
	>
		<MeshWave {...props} style={{ display: 'block', width: '100%', height: '100%' }} />
	</div>
)

Playground.args = {
	appearance: 'light',
	columns: 100,
	rows: 100,
	amplitude: 1,
	speed: 1,
	pointSize: 2.5,
	connections: 0.3,
	aperture: 1,
	particles: 200,
	pull: 1,
	radius: 0.1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 2, max: 150, step: 1 } },
	rows: { control: { type: 'range', min: 2, max: 150, step: 1 } },
	amplitude: { control: { type: 'range', min: 0, max: 3, step: 0.01 } },
	speed: { control: { type: 'range', min: 0, max: 5, step: 0.01 } },
	pointSize: { control: { type: 'range', min: 0, max: 8, step: 0.1 } },
	connections: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	aperture: { control: { type: 'range', min: 0, max: 3, step: 0.01 } },
	particles: { control: { type: 'range', min: 0, max: 1000, step: 1 } },
	pull: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	radius: { control: { type: 'range', min: 0, max: 0.5, step: 0.01 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Mesh Wave' }
