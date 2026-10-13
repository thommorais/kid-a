import { MolnarQuadrilaterals } from '@journ/reckoner/molnar-quadrilaterals'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof MolnarQuadrilaterals>, 'appearance' | 'columns' | 'rows' | 'levels' | 'disorder' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, levels, disorder, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarQuadrilaterals
			appearance={appearance}
			columns={columns}
			rows={rows}
			levels={levels}
			disorder={disorder}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 5,
	rows: 5,
	levels: 4,
	disorder: 0.12,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 1, max: 20, step: 1 } },
	rows: { control: { type: 'range', min: 1, max: 20, step: 1 } },
	levels: { control: { type: 'range', min: 1, max: 12, step: 1 } },
	disorder: { control: { type: 'range', min: 0, max: 0.6, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar quadrilaterals' }
