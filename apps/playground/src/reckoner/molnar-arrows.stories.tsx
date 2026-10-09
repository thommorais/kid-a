import { MolnarArrows } from '@journ/reckoner/molnar-arrows'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof MolnarArrows>, 'appearance' | 'columns' | 'rows' | 'scatter' | 'head' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, scatter, head, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarArrows
			appearance={appearance}
			columns={columns}
			rows={rows}
			scatter={scatter}
			head={head}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 12,
	rows: 12,
	scatter: 1,
	head: 0.3,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	rows: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	scatter: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	head: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar arrows' }
