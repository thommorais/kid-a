import { MolnarConcentricSpiral } from '@journ/reckoner/molnar-concentric-spiral'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof MolnarConcentricSpiral>, 'appearance' | 'turns' | 'wobble' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, turns, wobble, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarConcentricSpiral appearance={appearance} turns={turns} wobble={wobble} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	turns: 8,
	wobble: 0.1,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	turns: { control: { type: 'range', min: 1, max: 30, step: 1 } },
	wobble: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar concentric spiral' }
