import { HologramGlitch } from '@journ/reckoner/hologram-glitch'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof HologramGlitch>, 'appearance' | 'glitch' | 'scanSpeed' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ children }: { children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: '#0b0b0f' }}>{children}</div>
)

export const Playground = ({ appearance, glitch, scanSpeed, seed }: PlaygroundProps) => (
	<Stage>
		<HologramGlitch appearance={appearance} glitch={glitch} scanSpeed={scanSpeed} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	glitch: 1,
	scanSpeed: 1,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	glitch: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
	scanSpeed: { control: { type: 'range', min: 0, max: 4, step: 0.05 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Hologram glitch' }
