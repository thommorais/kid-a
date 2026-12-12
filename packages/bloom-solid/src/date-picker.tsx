import { DatePicker as Nude, useDatePicker } from '@journ/nude-solid/date-picker'
import { Drawer } from './drawer.jsx'
import { pickerTrigger, pickerValue } from './lib/picker.jsx'

const DatePicker = {
	Provider: Nude.Provider,
	Root: Nude.Root,
	Trigger: pickerTrigger(Nude.Trigger),
	Value: pickerValue(Nude.Value),
	Content: Drawer.Content,
	Title: Drawer.Title,
	Description: Drawer.Description,
	Calendar: Nude.Calendar,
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
} from '@journ/nude-solid/date-picker'
