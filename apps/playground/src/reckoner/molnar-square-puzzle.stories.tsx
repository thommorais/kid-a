import { MolnarSquarePuzzle } from '@journ/reckoner/molnar-square-puzzle'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof MolnarSquarePuzzle>, 'appearance' | 'columns' | 'rows' | 'shift' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, shift, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarSquarePuzzle appearance={appearance} columns={columns} rows={rows} shift={shift} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 8,
	rows: 8,
	shift: 0.1,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	rows: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	shift: { control: { type: 'range', min: 0, max: 0.5, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar square puzzle' }
