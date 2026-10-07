import { Frame, Header, Heading, Months, Next, Previous, Years } from './calendar-parts'
import { Root } from './month-picker-parts'

const MonthPicker: {
	Root: typeof Root
	Frame: typeof Frame
	Header: typeof Header
	Heading: typeof Heading
	Previous: typeof Previous
	Next: typeof Next
	Months: typeof Months
	Years: typeof Years
} = { Root, Frame, Header, Heading, Previous, Next, Months, Years }

export { MonthPicker }
export type { RootProps as MonthPickerProps } from './month-picker-parts'
