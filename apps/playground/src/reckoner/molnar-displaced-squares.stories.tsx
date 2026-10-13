import { MolnarDisplacedSquares } from '@journ/reckoner/molnar-displaced-squares'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<
		ComponentProps<typeof MolnarDisplacedSquares>,
		'appearance' | 'columns' | 'rows' | 'density' | 'smallest' | 'largest' | 'displacement' | 'seed'
	>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({
	appearance,
	columns,
	rows,
	density,
	smallest,
	largest,
	displacement,
	seed,
}: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarDisplacedSquares
			appearance={appearance}
			columns={columns}
			rows={rows}
			density={density}
			smallest={smallest}
			largest={largest}
			displacement={displacement}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 11,
	rows: 10,
	density: 0.8,
	smallest: 0.1,
	largest: 0.9,
	displacement: 0.3,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	rows: { control: { type: 'range', min: 1, max: 40, step: 1 } },
	density: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	smallest: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	largest: { control: { type: 'range', min: 0, max: 1.5, step: 0.01 } },
	displacement: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar displaced squares' }
