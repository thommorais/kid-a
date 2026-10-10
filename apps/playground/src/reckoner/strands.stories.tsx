import { Strands } from '@journ/reckoner/strands'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof Strands>, 'appearance' | 'columns' | 'rows' | 'chaos' | 'seed' | 'fadeFrom'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, chaos, seed, fadeFrom }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<Strands
			appearance={appearance}
			columns={columns}
			rows={rows}
			chaos={chaos}
			seed={seed}
			fadeFrom={fadeFrom}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 44,
	rows: 63,
	chaos: 0.8,
	seed: 1,
	fadeFrom: 0.8,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 4, max: 150, step: 1 } },
	rows: { control: { type: 'range', min: 4, max: 200, step: 1 } },
	chaos: { control: { type: 'range', min: 0, max: 2, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
	fadeFrom: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Strands' }
