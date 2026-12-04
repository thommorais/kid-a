import { Indicator, Root } from './label-parts'

const Label: {
	Root: typeof Root
	Indicator: typeof Indicator
} = { Root, Indicator }

export { Label }
export type { ControlState as LabelControlState, IndicatorProps as LabelIndicatorProps } from './label-parts'
