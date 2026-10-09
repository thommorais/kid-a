import { ChaoticCirclesWgsl } from '@journ/reckoner/chaotic-circles-wgsl'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof ChaoticCirclesWgsl>, 'appearance' | 'circles' | 'noise' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, circles, noise, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<ChaoticCirclesWgsl appearance={appearance} circles={circles} noise={noise} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	circles: 83,
	noise: 0.205,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	circles: { control: { type: 'range', min: 1, max: 300, step: 1 } },
	noise: { control: { type: 'range', min: 0, max: 1, step: 0.005 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Chaotic circles (WGSL)' }
