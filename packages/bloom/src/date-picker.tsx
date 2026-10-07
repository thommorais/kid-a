import {
	Calendar,
	Provider,
	Root,
	Trigger,
	Value,
	useDatePicker,
	type DatePickerActions,
	type DatePickerContextValue,
	type DatePickerMeta,
	type DatePickerState,
	type RootProps,
} from './date-picker-parts'
import { Content, Description, Title } from './drawer-parts'

const DatePicker: {
	Provider: typeof Provider
	Root: typeof Root
	Trigger: typeof Trigger
	Value: typeof Value
	Content: typeof Content
	Title: typeof Title
	Description: typeof Description
	Calendar: typeof Calendar
} = { Provider, Root, Trigger, Value, Content, Title, Description, Calendar }

export { DatePicker, useDatePicker }
export type { DatePickerActions, DatePickerContextValue, DatePickerMeta, DatePickerState, RootProps as DatePickerProps }
