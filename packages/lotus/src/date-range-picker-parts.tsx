'use client'

import * as Nude from '@journ/nude/date-range-picker-parts'
import type { ComponentPropsWithRef } from 'react'
import { stylePicker, type PickerTrigger, type PickerValue } from './lib/picker'

const Provider: typeof Nude.Provider = Nude.Provider
const Root: typeof Nude.Root = Nude.Root
const Calendar: typeof Nude.Calendar = Nude.Calendar
const useDateRangePicker: typeof Nude.useDateRangePicker = Nude.useDateRangePicker
const picker = stylePicker(Nude)
const Trigger: PickerTrigger = picker.Trigger
const Value: PickerValue<ComponentPropsWithRef<typeof Nude.Value>> = picker.Value

export { Provider, Root, Trigger, Value, Calendar, useDateRangePicker }
export type {
	DateRange,
	DateRangePickerActions,
	DateRangePickerContextValue,
	DateRangePickerMeta,
	DateRangePickerState,
	RootProps,
} from '@journ/nude/date-range-picker-parts'
