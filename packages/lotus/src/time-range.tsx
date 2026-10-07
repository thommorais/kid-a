import { Duration, Root, Start, Stop } from './time-range-parts'

const TimeRange: {
	Root: typeof Root
	Start: typeof Start
	Stop: typeof Stop
	Duration: typeof Duration
} = { Root, Start, Stop, Duration }

export { TimeRange }
export type { RootProps as TimeRangeProps, TimeRangeValue } from './time-range-parts'
