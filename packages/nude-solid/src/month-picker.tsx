import { startOfMonth } from '@journ/fitter-happier/month'
import type { JSX } from '@solidjs/web'
import type { ParentProps } from 'solid-js'
import { Calendar, createCalendarNavigation } from './calendar.jsx'
import { createControllable } from './controllable.js'

type MonthPickerProps = ParentProps<{
	value?: Date | null
	defaultValue?: Date | null
	onValueChange?: (month: Date) => void
	defaultMonth?: Date
	locale?: string
}>

const Root = (props: MonthPickerProps): JSX.Element => {
	const [selected, setSelected] = createControllable<Date | null>({
		value: () => (props.value ? startOfMonth(props.value) : props.value),
		defaultValue: () => (props.defaultValue ? startOfMonth(props.defaultValue) : null),
		equals: (a, b) => a?.getTime() === b?.getTime(),
		onChange: next => {
			if (next) props.onValueChange?.(next)
		},
	})
	const { month, view, navigation } = createCalendarNavigation(
		() => props.defaultMonth ?? selected() ?? new Date(),
		'months',
	)

	return (
		<Calendar.Provider
			state={{
				get selected() {
					return selected()
				},
				get month() {
					return month()
				},
				get view() {
					return view()
				},
			}}
			actions={{
				...navigation,
				select: () => undefined,
				showView: next => navigation.showView(next === 'days' ? 'months' : next),
				showMonth: next => {
					if (view() === 'months') setSelected(startOfMonth(next))
					navigation.showMonth(next)
				},
			}}
			meta={{
				get locale() {
					return props.locale ?? 'en'
				},
				weekStartsOn: 0,
			}}
		>
			{props.children}
		</Calendar.Provider>
	)
}

const MonthPicker = {
	Root,
	Frame: Calendar.Frame,
	Header: Calendar.Header,
	Heading: Calendar.Heading,
	Previous: Calendar.Previous,
	Next: Calendar.Next,
	Months: Calendar.Months,
	Years: Calendar.Years,
}

export { MonthPicker }
export type { MonthPickerProps }
