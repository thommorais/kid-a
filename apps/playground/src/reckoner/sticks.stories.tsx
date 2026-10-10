import { Sticks } from '@journ/reckoner/sticks'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof Sticks>, 'appearance' | 'columns' | 'rows' | 'radius' | 'pull' | 'scatter' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, radius, pull, scatter, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<Sticks
			appearance={appearance}
			columns={columns}
			rows={rows}
			radius={radius}
			pull={pull}
			scatter={scatter}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 33,
	rows: 33,
	radius: 6,
	pull: 1,
	scatter: 0.5,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 4, max: 100, step: 1 } },
	rows: { control: { type: 'range', min: 4, max: 100, step: 1 } },
	radius: { control: { type: 'range', min: 1, max: 30, step: 0.5 } },
	pull: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	scatter: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Sticks' }
