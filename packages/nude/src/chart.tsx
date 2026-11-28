import {
	Provider,
	Root,
	Frame,
	Container,
	Tooltip,
	Legend,
	TooltipFrame,
	TooltipLabel,
	Row,
	Label,
	Value,
	Indicator,
	TooltipContent,
	LegendContent,
	AreaChart,
	BarChart,
	LineChart,
	PieChart,
	ComposedChart,
	Area,
	Bar,
	Line,
	Pie,
	Cell,
	XAxis,
	YAxis,
	CartesianGrid,
	useChart,
} from './chart-parts'

const Chart: {
	Provider: typeof Provider
	Root: typeof Root
	Frame: typeof Frame
	Container: typeof Container
	Tooltip: typeof Tooltip
	Legend: typeof Legend
	TooltipFrame: typeof TooltipFrame
	TooltipLabel: typeof TooltipLabel
	Row: typeof Row
	Label: typeof Label
	Value: typeof Value
	Indicator: typeof Indicator
	TooltipContent: typeof TooltipContent
	LegendContent: typeof LegendContent
	AreaChart: typeof AreaChart
	BarChart: typeof BarChart
	LineChart: typeof LineChart
	PieChart: typeof PieChart
	ComposedChart: typeof ComposedChart
	Area: typeof Area
	Bar: typeof Bar
	Line: typeof Line
	Pie: typeof Pie
	Cell: typeof Cell
	XAxis: typeof XAxis
	YAxis: typeof YAxis
	CartesianGrid: typeof CartesianGrid
} = {
	Provider,
	Root,
	Frame,
	Container,
	Tooltip,
	Legend,
	TooltipFrame,
	TooltipLabel,
	Row,
	Label,
	Value,
	Indicator,
	TooltipContent,
	LegendContent,
	AreaChart,
	BarChart,
	LineChart,
	PieChart,
	ComposedChart,
	Area,
	Bar,
	Line,
	Pie,
	Cell,
	XAxis,
	YAxis,
	CartesianGrid,
}

export { Chart, useChart }
export type { ChartConfig, ChartContextValue } from './chart-parts'
