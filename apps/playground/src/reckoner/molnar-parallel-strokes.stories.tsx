import { MolnarParallelStrokes } from '@journ/reckoner/molnar-parallel-strokes'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof MolnarParallelStrokes>, 'appearance' | 'columns' | 'rows' | 'strokes' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, strokes, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarParallelStrokes
			appearance={appearance}
			columns={columns}
			rows={rows}
			strokes={strokes}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 8,
	rows: 8,
	strokes: 7,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	rows: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	strokes: { control: { type: 'range', min: 1, max: 30, step: 1 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar parallel strokes' }
