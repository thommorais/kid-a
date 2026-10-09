import { MolnarRadialDistribution } from '@journ/reckoner/molnar-radial-distribution'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof MolnarRadialDistribution>, 'appearance' | 'rays' | 'inner' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, rays, inner, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarRadialDistribution appearance={appearance} rays={rays} inner={inner} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	rays: 160,
	inner: 0.12,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	rays: { control: { type: 'range', min: 1, max: 1000, step: 1 } },
	inner: { control: { type: 'range', min: 0, max: 0.95, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar radial distribution' }
