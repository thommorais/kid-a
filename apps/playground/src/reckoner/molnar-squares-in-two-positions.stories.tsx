import { MolnarSquaresInTwoPositions } from '@journ/reckoner/molnar-squares-in-two-positions'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<
		ComponentProps<typeof MolnarSquaresInTwoPositions>,
		'appearance' | 'columns' | 'rows' | 'size' | 'angle' | 'share' | 'seed'
	>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, columns, rows, size, angle, share, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<MolnarSquaresInTwoPositions
			appearance={appearance}
			columns={columns}
			rows={rows}
			size={size}
			angle={angle}
			share={share}
			seed={seed}
			style={fill}
		/>
	</Stage>
)

Playground.args = {
	appearance: 'light',
	columns: 25,
	rows: 25,
	size: 0.62,
	angle: 45,
	share: 0.5,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	columns: { control: { type: 'range', min: 1, max: 60, step: 1 } },
	rows: { control: { type: 'range', min: 1, max: 60, step: 1 } },
	size: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	angle: { control: { type: 'range', min: 0, max: 90, step: 1 } },
	share: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Molnar squares in two positions' }
