import { ChaoticCircles } from '@journ/reckoner/chaotic-circles'
import { create } from '@journ/reckoner/store'
import { useState, type ComponentProps, type ReactElement, type ReactNode } from 'react'

type PlaygroundProps = Required<
	Pick<ComponentProps<typeof ChaoticCircles>, 'appearance' | 'circles' | 'noise' | 'seed'>
>

const fill = { display: 'block', width: '100%', height: '100%' } as const

const Stage = ({ dark = false, children }: { dark?: boolean; children: ReactNode }): ReactElement => (
	<div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: dark ? '#0b0b0f' : '#ffffff' }}>
		{children}
	</div>
)

export const Playground = ({ appearance, circles, noise, seed }: PlaygroundProps) => (
	<Stage dark={appearance === 'dark'}>
		<ChaoticCircles appearance={appearance} circles={circles} noise={noise} seed={seed} style={fill} />
	</Stage>
)

Playground.args = {
	appearance: 'light',
	circles: 83,
	noise: 0.205,
	seed: 1,
}

Playground.argTypes = {
	appearance: { control: { type: 'radio' }, options: ['light', 'dark'] },
	circles: { control: { type: 'range', min: 1, max: 300, step: 1 } },
	noise: { control: { type: 'range', min: 0, max: 1, step: 0.005 } },
	seed: { control: { type: 'range', min: 0, max: 20, step: 1 } },
}

export const StoreControls = () => {
	const [art] = useState(() => create({ noise: 0.205, circles: 83 }))
	return (
		<Stage>
			<ChaoticCircles store={art} style={fill} />
			<div style={{ position: 'absolute', top: 24, left: 24, display: 'grid', gap: 12, color: '#111' }}>
				<label>
					Noise
					<input
						type='range'
						min={0}
						max={1}
						step={0.005}
						defaultValue={art.getState().noise}
						onChange={event => art.setState('noise', event.currentTarget.valueAsNumber)}
					/>
				</label>
				<label>
					Circles
					<input
						type='range'
						min={1}
						max={300}
						step={1}
						defaultValue={art.getState().circles}
						onChange={event => art.setState('circles', event.currentTarget.valueAsNumber)}
					/>
				</label>
			</div>
		</Stage>
	)
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Reckoner / Chaotic circles' }
