import { addMonths, formatMonthYear, startOfMonth } from '@journ/fitter-happier/month'
import type { JSX } from '@solidjs/web'
import { createContext, omit, useContext } from 'solid-js'
import { createControllable } from './controllable.js'
import { composeEventHandlers } from './events.js'

type MonthStepperContextValue = {
	state: { readonly month: Date }
	actions: { step: (months: number) => void }
	meta: { readonly locale: string }
}

const Context = createContext<MonthStepperContextValue | null>(null, { name: 'MonthStepper.Root' })

const useMonthStepper = (): MonthStepperContextValue => {
	const value = useContext(Context)
	if (value === null) throw new Error('Must be rendered inside MonthStepper.Root')
	return value
}

type MonthStepperProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, 'defaultValue'> & {
	value?: Date
	defaultValue?: Date
	onValueChange?: (month: Date) => void
	locale?: string
}

const Root = (props: MonthStepperProps): JSX.Element => {
	const [month, setMonth] = createControllable<Date>({
		value: () => (props.value ? startOfMonth(props.value) : undefined),
		defaultValue: () => startOfMonth(props.defaultValue ?? new Date()),
		equals: (a, b) => a.getTime() === b.getTime(),
		onChange: next => props.onValueChange?.(next),
	})

	return (
		<Context
			value={{
				state: {
					get month() {
						return month()
					},
				},
				actions: { step: months => setMonth(current => addMonths(current, months)) },
				meta: {
					get locale() {
						return props.locale ?? 'en'
					},
				},
			}}
		>
			<div {...omit(props, 'value', 'defaultValue', 'onValueChange', 'locale')} data-slot='month-stepper' />
		</Context>
	)
}

type StepProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
	onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>
}

const Previous = (props: StepProps): JSX.Element => {
	const context = useMonthStepper()
	return (
		<button
			type='button'
			aria-label='Previous month'
			{...omit(props, 'onClick')}
			data-slot='month-stepper-previous'
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.step(-1))(event)}
		/>
	)
}

const Next = (props: StepProps): JSX.Element => {
	const context = useMonthStepper()
	return (
		<button
			type='button'
			aria-label='Next month'
			{...omit(props, 'onClick')}
			data-slot='month-stepper-next'
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.step(1))(event)}
		/>
	)
}

const Label = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
	const context = useMonthStepper()
	return (
		<span {...omit(props, 'children')} data-slot='month-stepper-label' aria-live='polite'>
			{props.children ?? formatMonthYear(context.state.month, context.meta.locale)}
		</span>
	)
}

const MonthStepper = { Root, Previous, Label, Next }

export { MonthStepper, useMonthStepper }
export type { MonthStepperContextValue, MonthStepperProps }
