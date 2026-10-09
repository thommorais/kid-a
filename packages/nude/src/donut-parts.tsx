'use client'

import { clamp } from '@journ/fitter-happier/clamp'
import { createRequiredContext } from '@journ/lift/required-context'
import * as RadixProgress from '@radix-ui/react-progress'
import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import { ratioOf } from './lib/ratio'
import type { Styled } from './styled'

const VIEW_BOX = 100
const CENTER = VIEW_BOX / 2

const [PercentageContext, usePercentage] = createRequiredContext<number>('Donut.Root')
const [ThicknessContext, useThickness] = createRequiredContext<number>('Donut.Ring')

type RootProps = Omit<ComponentPropsWithRef<typeof RadixProgress.Root>, 'value'> & { value: number }

const Root = ({ value, max = 100, ...props }: RootProps): JSX.Element => (
	<PercentageContext value={Math.round(ratioOf(value, max) * 10_000) / 100}>
		<RadixProgress.Root data-slot='donut' value={clamp(value, 0, max)} max={max} {...props} />
	</PercentageContext>
)

type RingProps = ComponentPropsWithRef<'svg'> & { thickness?: number }

const Ring = ({ thickness = 10, ...props }: RingProps): JSX.Element => (
	<ThicknessContext value={thickness}>
		<svg data-slot='donut-ring' viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`} aria-hidden {...props} />
	</ThicknessContext>
)

const circle = (thickness: number): { cx: number; cy: number; r: number; fill: string; strokeWidth: number } => ({
	cx: CENTER,
	cy: CENTER,
	r: CENTER - thickness / 2,
	fill: 'none',
	strokeWidth: thickness,
})

const Track: Styled<'circle'> = props => <circle data-slot='donut-track' {...circle(useThickness())} {...props} />

const Indicator: Styled<'circle'> = props => {
	const percentage = usePercentage()

	return (
		<circle
			data-slot='donut-indicator'
			{...circle(useThickness())}
			pathLength={100}
			strokeDasharray={`${percentage} 100`}
			transform={`rotate(-90 ${CENTER} ${CENTER})`}
			{...props}
		/>
	)
}

const Center: Styled<'div'> = part('div', 'donut-center')

export { Center, Indicator, Ring, Root, Track }
export type { RingProps, RootProps }
