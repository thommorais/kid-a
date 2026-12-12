import type { JSX } from '@solidjs/web'
import { omit, type ParentProps } from 'solid-js'
import {
	Calendar as CalendarParts,
	createCalendarNavigation,
	type CalendarProps as CalendarRootProps,
} from './calendar.jsx'
import { Drawer } from './drawer.jsx'
import { isSameMonth } from './lib/calendar-math.js'
import { createOpenSession } from './lib/open-session.js'
import {
	createPicker,
	type PickerActions,
	type PickerContextValue,
	type PickerState,
	type PickerValueProps,
} from './picker.jsx'

type DatePickerMeta = { readonly locale?: string }
type DatePickerState = PickerState<Date>
type DatePickerActions = PickerActions<Date>
type DatePickerContextValue = PickerContextValue<Date, DatePickerMeta>

const picker = createPicker<Date, DatePickerMeta>('DatePicker', 'date-picker')
const useDatePicker = picker.usePicker

type DatePickerProps = ParentProps<{
	value?: Date | null
	defaultValue?: Date | null
	onValueChange?: (date: Date) => void
	locale?: string
}>

const Root = (props: DatePickerProps): JSX.Element => {
	const { state, actions } = picker.createPickerState({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? null,
		onValueChange: date => props.onValueChange?.(date),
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

type DatePickerValueProps = Omit<PickerValueProps, 'children'> & { format?: Intl.DateTimeFormatOptions }

const Value = (props: DatePickerValueProps): JSX.Element => {
	const context = useDatePicker()
	const text = () => {
		const value = context.state.value
		return value && new Intl.DateTimeFormat(context.meta.locale, props.format ?? { dateStyle: 'medium' }).format(value)
	}
	return <picker.Value {...omit(props, 'format')}>{text()}</picker.Value>
}

type DatePickerCalendarProps = Omit<CalendarRootProps, 'value' | 'defaultValue' | 'onValueChange' | 'locale'>

const Calendar = (props: DatePickerCalendarProps): JSX.Element => {
	const context = useDatePicker()
	const session = createOpenSession(() => context.state.open)
	const { month, view, navigation } = createCalendarNavigation(
		() => props.defaultMonth ?? context.state.value ?? new Date(),
		'days',
		session,
	)

	return (
		<CalendarParts.Provider
			state={{
				get selected() {
					return context.state.value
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
					context.actions.select(date)
					if (!isSameMonth(date, month())) navigation.showMonth(date)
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

const DatePicker = {
	Provider: picker.Provider,
	Root,
	Trigger: picker.Trigger,
	Value,
	Content: Drawer.Content,
	Title: Drawer.Title,
	Description: Drawer.Description,
	Calendar,
}

export { DatePicker, useDatePicker }
export type {
	DatePickerActions,
	DatePickerCalendarProps,
	DatePickerContextValue,
	DatePickerMeta,
	DatePickerProps,
	DatePickerState,
	DatePickerValueProps,
}
