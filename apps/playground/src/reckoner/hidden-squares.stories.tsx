import { HiddenSquares } from '@journ/reckoner/hidden-squares'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<
		ComponentProps<typeof HiddenSquares>,
		'appearance' | 'columns' | 'rows' | 'smallest' | 'largest' | 'seed' | 'wave'
	>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, smallest, largest, seed, wave }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<HiddenSquares
			appearance={appearance}
			columns={columns}
			rows={rows}
			smallest={smallest}
			largest={largest}
			seed={seed}
			wave={wave}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 17,
	rows: 17,
	smallest: 0.25,
	largest: 0.92,
	seed: 1,
	wave: false,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 2, max: 80, step: 1 } },
	rows: { control: { type: 'range', min: 2, max: 80, step: 1 } },
	smallest: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	largest: { control: { type: 'range', min: 0, max: 1.5, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Hidden squares' }
