'use client'

import { createRequiredContext } from '@journ/lift'
import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'

type StepStatus = 'complete' | 'current' | 'upcoming'

type StepperContextValue = { value: number }
type ItemContextValue = { step: number; status: StepStatus }

const [StepperContext, useStepper] = createRequiredContext<StepperContextValue>('Stepper.Root')
const [ItemContext, useStepperItem] = createRequiredContext<ItemContextValue>('Stepper.Item')

type RootProps = ComponentPropsWithRef<'ol'> & {
	/** The step the user is on, starting at 1. */
	value: number
}

const Root = ({ value, ...props }: RootProps) => (
	<StepperContext value={{ value }}>
		<ol data-slot='stepper' {...props} />
	</StepperContext>
)

type ItemProps = ComponentPropsWithRef<'li'> & { step: number }

const Item = ({ step, ...props }: ItemProps) => {
	const context = useStepper()
	const status: StepStatus = step < context.value ? 'complete' : step === context.value ? 'current' : 'upcoming'

	return (
		<ItemContext value={{ step, status }}>
			<li
				data-slot='stepper-item'
				data-status={status}
				aria-current={status === 'current' ? 'step' : undefined}
				{...props}
			/>
		</ItemContext>
	)
}

/** Shows the step number unless children are given. */
const Indicator = ({ children, ...props }: ComponentPropsWithRef<'span'>) => {
	const { step } = useStepperItem()

	return (
		<span data-slot='stepper-indicator' aria-hidden {...props}>
			{children ?? step}
		</span>
	)
}

const Label = part('span', 'stepper-label')
const Description = part('span', 'stepper-description')

export { Root, Item, Indicator, Label, Description, useStepperItem }
export type { StepStatus }
