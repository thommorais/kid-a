import type { JSX } from '@solidjs/web'
import { omit, type ParentProps } from 'solid-js'
import { Calendar as CalendarParts, createCalendarNavigation, type Weekday } from './calendar.jsx'
import { Drawer } from './drawer.jsx'
import { orderRange } from './lib/calendar-math.js'
import { createOpenSession, createSessionState } from './lib/open-session.js'
import {
	createPicker,
	type PickerActions,
	type PickerContextValue,
	type PickerState,
	type PickerValueProps,
} from './picker.jsx'

type DateRange = { from: Date; to: Date }
type DateRangePickerMeta = { readonly locale?: string }
type DateRangePickerState = PickerState<DateRange>
type DateRangePickerActions = PickerActions<DateRange>
type DateRangePickerContextValue = PickerContextValue<DateRange, DateRangePickerMeta>

const picker = createPicker<DateRange, DateRangePickerMeta>('DateRangePicker', 'date-range-picker')
const useDateRangePicker = picker.usePicker

type DateRangePickerProps = ParentProps<{
	value?: DateRange | null
	defaultValue?: DateRange | null
	onValueChange?: (range: DateRange) => void
	locale?: string
}>

const Root = (props: DateRangePickerProps): JSX.Element => {
	const { state, actions } = picker.createPickerState({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? null,
		onValueChange: range => props.onValueChange?.(range),
	})

	return (
		<picker.Provider
			state={state}
			actions={actions}
			meta={{
				get locale() {
					return props.locale ?? 'en'
				},
			}}
		>
			{props.children}
		</picker.Provider>
	)
}

type DateRangePickerValueProps = Omit<PickerValueProps, 'children'> & { format?: Intl.DateTimeFormatOptions }

const Value = (props: DateRangePickerValueProps): JSX.Element => {
	const context = useDateRangePicker()
	const text = () => {
		const value = context.state.value
		if (!value) return undefined
		const format = new Intl.DateTimeFormat(context.meta.locale, props.format ?? { dateStyle: 'medium' })
		return format.formatRange(value.from, value.to)
	}
	return <picker.Value {...omit(props, 'format')}>{text()}</picker.Value>
}

type DateRangePickerCalendarProps = ParentProps<{ defaultMonth?: Date; weekStartsOn?: Weekday }>

const Calendar = (props: DateRangePickerCalendarProps): JSX.Element => {
	const context = useDateRangePicker()
	const session = createOpenSession(() => context.state.open)
	const [anchor, setAnchor] = createSessionState<Date | null>(session, () => null)
	const { month, view, navigation } = createCalendarNavigation(
		() => props.defaultMonth ?? context.state.value?.from ?? new Date(),
		'days',
		session,
	)

	return (
		<CalendarParts.Provider
			state={{
				selected: null,
				get range() {
					const start = anchor()
					return start ? { from: start, to: null } : context.state.value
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
				select: date => {
					const start = anchor()
					if (!start) {
						setAnchor(() => date)
						return
					}
					setAnchor(() => null)
					context.actions.select(orderRange(start, date))
				},
			}}
			meta={{
				get locale() {
					return context.meta.locale
				},
				get weekStartsOn() {
					return props.weekStartsOn ?? 0
				},
			}}
		>
			{props.children}
		</CalendarParts.Provider>
	)
}

const DateRangePicker = {
	Provider: picker.Provider,
	Root,
	Trigger: picker.Trigger,
	Value,
	Content: Drawer.Content,
	Title: Drawer.Title,
	Description: Drawer.Description,
	Calendar,
}

export { DateRangePicker, useDateRangePicker }
export type {
	DateRange,
	DateRangePickerActions,
	DateRangePickerCalendarProps,
	DateRangePickerContextValue,
	DateRangePickerMeta,
	DateRangePickerProps,
	DateRangePickerState,
	DateRangePickerValueProps,
}
