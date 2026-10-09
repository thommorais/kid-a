import { Orrery } from '@journ/reckoner/orrery'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<
		ComponentProps<typeof Orrery>,
		'appearance' | 'particles' | 'eccentricity' | 'alignment' | 'gaps' | 'thickness' | 'aperture' | 'speed' | 'seed'
	>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({
	appearance,
	particles,
	eccentricity,
	alignment,
	gaps,
	thickness,
	aperture,
	speed,
	seed,
}: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<Orrery
			appearance={appearance}
			particles={particles}
			eccentricity={eccentricity}
			alignment={alignment}
			gaps={gaps}
			thickness={thickness}
			aperture={aperture}
			speed={speed}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	particles: 12000,
	eccentricity: 0.25,
	alignment: 0.6,
	gaps: 1,
	thickness: 0.08,
	aperture: 1,
	speed: 1,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	particles: { control: { type: 'range', min: 100, max: 40000, step: 100 } },
	eccentricity: { control: { type: 'range', min: 0, max: 0.8, step: 0.01 } },
	alignment: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	gaps: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	thickness: { control: { type: 'range', min: 0, max: 0.4, step: 0.005 } },
	aperture: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
	speed: { control: { type: 'range', min: 0, max: 4, step: 0.05 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Orrery' }
