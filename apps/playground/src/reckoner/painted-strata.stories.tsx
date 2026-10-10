import { PaintedStrata } from '@journ/reckoner/painted-strata'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<Pick<ComponentProps<typeof PaintedStrata>, 'appearance' | 'layers' | 'speed' | 'seed'>>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ children }: { children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: '#0b0b0f' }}>{children}</div>
)

export const Playground = ({ appearance, layers, speed, seed }: PlaygroundProps) => (
	<Stage>
		<PaintedStrata appearance={appearance} layers={layers} speed={speed} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	layers: 16,
	speed: 0.5,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	layers: { control: { type: 'range', min: 1, max: 24, step: 1 } },
	speed: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Painted strata' }
