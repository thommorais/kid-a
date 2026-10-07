import {
	Days,
	Frame,
	Header,
	Heading,
	Months,
	Next,
	Previous,
	Provider,
	Root,
	Weekdays,
	Years,
	useCalendar,
	type CalendarActions,
	type CalendarContextValue,
	type CalendarMeta,
	type CalendarRange,
	type CalendarState,
	type CalendarView,
	type RootProps,
	type Weekday,
} from './calendar-parts'

const Calendar: {
	Provider: typeof Provider
	Root: typeof Root
	Frame: typeof Frame
	Header: typeof Header
	Heading: typeof Heading
	Previous: typeof Previous
	Next: typeof Next
	Weekdays: typeof Weekdays
	Days: typeof Days
	Months: typeof Months
	Years: typeof Years
} = { Provider, Root, Frame, Header, Heading, Previous, Next, Weekdays, Days, Months, Years }

export { Calendar, useCalendar }
export type {
	CalendarActions,
	CalendarContextValue,
	CalendarMeta,
	CalendarRange,
	CalendarState,
	CalendarView,
	RootProps as CalendarProps,
	Weekday,
}
