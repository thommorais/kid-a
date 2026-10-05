'use client'

import * as Nude from '@journ/nude/date-picker-parts'
import { stylePicker } from './lib/picker'

const { Provider, Root, Calendar, useDatePicker } = Nude
const { Trigger, Value } = stylePicker(Nude)

export { Provider, Root, Trigger, Value, Calendar, useDatePicker }
export type {
	DatePickerActions,
	DatePickerContextValue,
	DatePickerMeta,
	DatePickerState,
	RootProps,
} from '@journ/nude/date-picker-parts'
