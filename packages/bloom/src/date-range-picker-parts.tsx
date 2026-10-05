'use client'

import * as Nude from '@journ/nude/date-range-picker-parts'
import { stylePicker } from './lib/picker'

const { Provider, Root, Calendar, useDateRangePicker } = Nude
const { Trigger, Value } = stylePicker(Nude)

export { Provider, Root, Trigger, Value, Calendar, useDateRangePicker }
export type {
	DateRange,
	DateRangePickerActions,
	DateRangePickerContextValue,
	DateRangePickerMeta,
	DateRangePickerState,
	RootProps,
} from '@journ/nude/date-range-picker-parts'
