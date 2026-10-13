import { Bar, Root } from './waveform-parts'

const Waveform: {
	Root: typeof Root
	Bar: typeof Bar
} = { Root, Bar }

export { Waveform }
export type { BarProps as WaveformBarProps, RootProps as WaveformProps } from './waveform-parts'
