import { DateRangePicker as Nude, useDateRangePicker } from '@journ/nude-solid/date-range-picker'
import { Drawer } from './drawer.jsx'
import { pickerTrigger, pickerValue } from './lib/picker.jsx'

const DateRangePicker = {
	Provider: Nude.Provider,
	Root: Nude.Root,
	Trigger: pickerTrigger(Nude.Trigger),
	Value: pickerValue(Nude.Value),
	Content: Drawer.Content,
	Title: Drawer.Title,
	Description: Drawer.Description,
	Calendar: Nude.Calendar,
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
} from '@journ/nude-solid/date-range-picker'
