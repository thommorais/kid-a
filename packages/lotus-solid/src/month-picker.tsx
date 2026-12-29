import { MonthPicker as Nude } from '@journ/nude-solid/month-picker'
import { Calendar } from './calendar.jsx'

const MonthPicker = {
	Root: Nude.Root,
	Frame: Calendar.Frame,
	Header: Calendar.Header,
	Heading: Calendar.Heading,
	Previous: Calendar.Previous,
	Next: Calendar.Next,
	Months: Calendar.Months,
	Years: Calendar.Years,
}

export { MonthPicker }
export type { MonthPickerProps } from '@journ/nude-solid/month-picker'
