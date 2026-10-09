import { MolnarInterruptions } from '@journ/reckoner/molnar-interruptions'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<
		ComponentProps<typeof MolnarInterruptions>,
		'appearance' | 'columns' | 'rows' | 'interruptions' | 'tilt' | 'seed'
	>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, interruptions, tilt, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarInterruptions
			appearance={appearance}
			columns={columns}
			rows={rows}
			interruptions={interruptions}
			tilt={tilt}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 48,
	rows: 48,
	interruptions: 0.22,
	tilt: 0.08,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 2, max: 120, step: 1 } },
	rows: { control: { type: 'range', min: 2, max: 120, step: 1 } },
	interruptions: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	tilt: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar interruptions' }
