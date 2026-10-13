import { Bar, Item, Label, Root, Value } from './bar-chart-parts'

const BarChart: {
	Root: typeof Root
	Item: typeof Item
	Bar: typeof Bar
	Value: typeof Value
	Label: typeof Label
} = { Root, Item, Bar, Value, Label }

export { BarChart }
export type { ItemProps as BarChartItemProps, RootProps as BarChartProps } from './bar-chart-parts'
