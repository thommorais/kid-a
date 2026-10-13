import { Center, Indicator, Ring, Root, Track } from './donut-parts'

const Donut: {
	Root: typeof Root
	Ring: typeof Ring
	Track: typeof Track
	Indicator: typeof Indicator
	Center: typeof Center
} = { Root, Ring, Track, Indicator, Center }

export { Donut }
export type { RingProps as DonutRingProps, RootProps as DonutProps } from './donut-parts'
