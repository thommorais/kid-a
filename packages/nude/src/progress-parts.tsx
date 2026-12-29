'use client'

import { clamp } from '@journ/fitter-happier/clamp'
import { createRequiredContext } from '@journ/lift/required-context'
import type { ComponentPropsWithRef, JSX } from 'react'
import { Slot } from './lib/slot'

type ProgressState = { value: number; max: number }
const [ProgressContext, useProgress] = createRequiredContext<ProgressState>('Progress.Root')

type PartProps = ComponentPropsWithRef<'div'> & { asChild?: boolean }
type ProgressProps = PartProps & {
	value: number
	max?: number
	getValueLabel?: (value: number, max: number) => string
}

const attributes = ({ value, max }: ProgressState) => ({
	'data-state': value === max ? 'complete' : 'loading',
	'data-value': value,
	'data-max': max,
})

const Root = ({ asChild, value, max = 100, getValueLabel, ...props }: ProgressProps): JSX.Element => {
	const Component = asChild ? Slot : 'div'
	const limit = Number.isFinite(max) && max > 0 ? max : 100
	const current = Number.isNaN(value) ? 0 : clamp(value, 0, limit)
	const state = { value: current, max: limit }

	return (
		<ProgressContext value={state}>
			<Component
				data-slot='progress'
				role='progressbar'
				aria-valuemin={0}
				aria-valuemax={limit}
				aria-valuenow={current}
				aria-valuetext={getValueLabel ? getValueLabel(current, limit) : `${Math.round((current / limit) * 100)}%`}
				{...attributes(state)}
				{...props}
			/>
		</ProgressContext>
	)
}

const Indicator = ({ asChild, style, ...props }: PartProps): JSX.Element => {
	const Component = asChild ? Slot : 'div'
	const state = useProgress()
	const percentage = (state.value / state.max) * 100

	return (
		<Component
			data-slot='progress-indicator'
			{...attributes(state)}
			{...props}
			style={{ ...style, transform: `translateX(-${100 - percentage}%)` }}
		/>
	)
}

export { Root, Indicator }
export type { ProgressProps }
