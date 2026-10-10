import { Triangles } from '@journ/reckoner/triangles'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof Triangles>, 'appearance' | 'columns' | 'rows' | 'chaos' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, chaos, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<Triangles appearance={appearance} columns={columns} rows={rows} chaos={chaos} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 80,
	rows: 50,
	chaos: 0.65,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 4, max: 200, step: 1 } },
	rows: { control: { type: 'range', min: 4, max: 200, step: 1 } },
	chaos: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Triangles' }
