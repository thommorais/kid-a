import { DateRangePicker as Nude, useDateRangePicker } from '@journ/nude-solid/date-range-picker'
import { Drawer } from './drawer.jsx'
import { stylePicker } from './lib/picker.jsx'

const picker = stylePicker(Nude)
const DateRangePicker = {
	Provider: Nude.Provider,
	Root: Nude.Root,
	Trigger: picker.Trigger,
	Value: picker.Value,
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
