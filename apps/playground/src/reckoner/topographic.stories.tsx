import { Topographic } from '@journ/reckoner/topographic'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<Pick<ComponentProps<typeof Topographic>, 'appearance' | 'levels' | 'scale' | 'seed'>>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, levels, scale, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<Topographic appearance={appearance} levels={levels} scale={scale} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	levels: 14,
	scale: 1,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	levels: { control: { type: 'range', min: 3, max: 60, step: 1 } },
	scale: { control: { type: 'range', min: 0.2, max: 4, step: 0.05 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Topographic' }
