import { MolnarDisorderGrid } from '@journ/reckoner/molnar-disorder-grid'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof MolnarDisorderGrid>, 'appearance' | 'columns' | 'rows' | 'disorder' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, disorder, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarDisorderGrid
			appearance={appearance}
			columns={columns}
			rows={rows}
			disorder={disorder}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 14,
	rows: 14,
	disorder: 1.2,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	rows: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	disorder: { control: { type: 'range', min: 0, max: 3, step: 0.05 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar disorder grid' }
