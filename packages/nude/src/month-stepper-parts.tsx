'use client'

import { addMonths, formatMonthYear, startOfMonth } from '@journ/fitter-happier/month'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import type { ComponentPropsWithRef, JSX } from 'react'
import type { IconButtonProps } from './icon-button'
import { StepButton } from './step-button'
import type { Styled } from './styled'

type MonthStepperContextValue = {
	month: Date
	locale: string
	step: (months: number) => void
}

const [MonthStepperContext, useMonthStepper] = createRequiredContext<MonthStepperContextValue>('MonthStepper.Root')

type RootProps = Omit<ComponentPropsWithRef<'div'>, 'defaultValue'> & {
	value?: Date
	defaultValue?: Date
	onValueChange?: (month: Date) => void
	locale?: string
}

/** Always reports the first day of the month. */
const Root = ({ value, defaultValue, onValueChange, locale = 'en', ...props }: RootProps): JSX.Element => {
	const [selected, setSelected] = useControllableState(
		value ? startOfMonth(value) : undefined,
		startOfMonth(defaultValue ?? new Date()),
		onValueChange,
	)
	const month = selected ?? startOfMonth(new Date())

	return (
		<MonthStepperContext
			value={{
				month,
				locale,
				step: months => setSelected(addMonths(month, months)),
			}}
		>
			<div data-slot='month-stepper' {...props} />
		</MonthStepperContext>
	)
}

const Previous = (props: IconButtonProps): JSX.Element => {
	const { step } = useMonthStepper()
	return (
		<StepButton data-slot='month-stepper-previous' aria-label='Previous month' {...props} onStep={() => step(-1)} />
	)
}

const Next = (props: IconButtonProps): JSX.Element => {
	const { step } = useMonthStepper()
	return <StepButton data-slot='month-stepper-next' aria-label='Next month' {...props} onStep={() => step(1)} />
}

const Label: Styled<'span'> = props => {
	const { month, locale } = useMonthStepper()

	return (
		<span data-slot='month-stepper-label' aria-live='polite' {...props}>
			{props.children ?? formatMonthYear(month, locale)}
		</span>
	)
}

export { Root, Previous, Label, Next }
export type { RootProps }
