'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

type StepStatus = 'complete' | 'current' | 'upcoming'

type StepperContextValue = { value: number }
type ItemContextValue = { step: number; status: StepStatus }

const [StepperContext, useStepper] = createRequiredContext<StepperContextValue>('Stepper.Root')
const [ItemContext, useStepperItemContext] = createRequiredContext<ItemContextValue>('Stepper.Item')
const useStepperItem: () => ItemContextValue = useStepperItemContext

type RootProps = ComponentPropsWithRef<'ol'> & {
	/** The step the user is on, starting at 1. */
	value: number
}

const Root = ({ value, ...props }: RootProps): JSX.Element => (
	<StepperContext value={{ value }}>
		<ol data-slot='stepper' {...props} />
	</StepperContext>
)

type ItemProps = ComponentPropsWithRef<'li'> & { step: number }

const Item = ({ step, ...props }: ItemProps): JSX.Element => {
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
const Indicator: Styled<'span'> = ({ children, ...props }) => {
	const { step } = useStepperItem()

	return (
		<span data-slot='stepper-indicator' aria-hidden {...props}>
			{children ?? step}
		</span>
	)
}

const Label: Styled<'span'> = part('span', 'stepper-label')
const Description: Styled<'span'> = part('span', 'stepper-description')

export { Root, Item, Indicator, Label, Description, useStepperItem }
export type { StepStatus }
