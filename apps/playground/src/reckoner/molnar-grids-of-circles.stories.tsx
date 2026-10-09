import { MolnarGridsOfCircles } from '@journ/reckoner/molnar-grids-of-circles'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof MolnarGridsOfCircles>, 'appearance' | 'columns' | 'rows' | 'rings' | 'variation' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, rings, variation, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarGridsOfCircles
			appearance={appearance}
			columns={columns}
			rows={rows}
			rings={rings}
			variation={variation}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 12,
	rows: 12,
	rings: 7,
	variation: 0.6,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	rows: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	rings: { control: { type: 'range', min: 2, max: 20, step: 1 } },
	variation: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar grids of circles' }
