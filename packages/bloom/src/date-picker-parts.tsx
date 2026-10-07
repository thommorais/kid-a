'use client'

import * as Nude from '@journ/nude/date-picker-parts'
import type { ComponentPropsWithRef } from 'react'
import { stylePicker, type PickerTrigger, type PickerValue } from './lib/picker'

const Provider: typeof Nude.Provider = Nude.Provider
const Root: typeof Nude.Root = Nude.Root
const Calendar: typeof Nude.Calendar = Nude.Calendar
const useDatePicker: typeof Nude.useDatePicker = Nude.useDatePicker
const picker = stylePicker(Nude)
const Trigger: PickerTrigger = picker.Trigger
const Value: PickerValue<ComponentPropsWithRef<typeof Nude.Value>> = picker.Value

export { Provider, Root, Trigger, Value, Calendar, useDatePicker }
export type {
	DatePickerActions,
	DatePickerContextValue,
	DatePickerMeta,
	DatePickerState,
	RootProps,
} from '@journ/nude/date-picker-parts'
