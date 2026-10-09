import { NoiseCircle } from '@journ/reckoner/noise-circle'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<Pick<ComponentProps<typeof NoiseCircle>, 'appearance' | 'rings' | 'noise' | 'seed'>>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, rings, noise, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<NoiseCircle appearance={appearance} rings={rings} noise={noise} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	rings: 32,
	noise: 1,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	rings: { control: { type: 'range', min: 1, max: 100, step: 1 } },
	noise: { control: { type: 'range', min: 0, max: 3, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Noise circle' }
