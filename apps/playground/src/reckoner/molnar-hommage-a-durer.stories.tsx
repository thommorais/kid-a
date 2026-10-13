import { MolnarHommageADurer } from '@journ/reckoner/molnar-hommage-a-durer'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof MolnarHommageADurer>, 'appearance' | 'columns' | 'rows' | 'points' | 'spread' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, points, spread, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarHommageADurer
			appearance={appearance}
			columns={columns}
			rows={rows}
			points={points}
			spread={spread}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 14,
	rows: 16,
	points: 12,
	spread: 0.8,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	rows: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	points: { control: { type: 'range', min: 2, max: 40, step: 1 } },
	spread: { control: { type: 'range', min: 0, max: 2, step: 0.05 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar hommage a durer' }
