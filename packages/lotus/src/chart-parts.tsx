'use client'

import type { JSX } from 'react'
import * as Nude from '@journ/nude/chart-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { raised } from './lib/theme'
import { displayLabel } from './lib/text-styles'
const Provider: typeof Nude.Provider = Nude.Provider
const Root: typeof Nude.Root = Nude.Root
const Container: typeof Nude.Container = Nude.Container
const Tooltip: typeof Nude.Tooltip = Nude.Tooltip
const Legend: typeof Nude.Legend = Nude.Legend
const AreaChart: typeof Nude.AreaChart = Nude.AreaChart
const BarChart: typeof Nude.BarChart = Nude.BarChart
const LineChart: typeof Nude.LineChart = Nude.LineChart
const PieChart: typeof Nude.PieChart = Nude.PieChart
const ComposedChart: typeof Nude.ComposedChart = Nude.ComposedChart
const Area: typeof Nude.Area = Nude.Area
const Bar: typeof Nude.Bar = Nude.Bar
const Line: typeof Nude.Line = Nude.Line
const Pie: typeof Nude.Pie = Nude.Pie
const Cell: typeof Nude.Cell = Nude.Cell
const XAxis: typeof Nude.XAxis = Nude.XAxis
const YAxis: typeof Nude.YAxis = Nude.YAxis
const CartesianGrid: typeof Nude.CartesianGrid = Nude.CartesianGrid
const useChart: typeof Nude.useChart = Nude.useChart
const Frame = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Frame>): JSX.Element => (
	<Nude.Frame
		{...props}
		className={cn(
			'h-64 w-full min-w-0 text-xs [&_.recharts-cartesian-axis-tick_text]:fill-current/70 [&_.recharts-cartesian-axis-line]:stroke-current/15 [&_.recharts-cartesian-axis-tick-line]:stroke-current/15 [&_.recharts-cartesian-grid_line]:stroke-current/10 [&_.recharts-tooltip-cursor]:fill-current/5 [&_.recharts-tooltip-cursor]:stroke-current/15 [&_.recharts-polar-grid_line]:stroke-current/10 [&_.recharts-sector]:stroke-transparent',
			className,
		)}
	/>
)
const TooltipFrame = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.TooltipFrame>): JSX.Element => (
	<Nude.TooltipFrame {...props} className={cn(raised, 'grid min-w-36 gap-2 rounded-2xl p-4 text-xs', className)} />
)
const TooltipLabel = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.TooltipLabel>): JSX.Element => (
	<Nude.TooltipLabel {...props} className={cn(displayLabel, className)} />
)
const Label = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Label>): JSX.Element => (
	<Nude.Label {...props} className={cn('opacity-70', className)} />
)
const Row = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Row>): JSX.Element => (
	<Nude.Row {...props} className={cn('flex items-center gap-2', className)} />
)
const Value = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Value>): JSX.Element => (
	<Nude.Value {...props} className={cn('ml-auto font-mono tabular-nums', className)} />
)
const Indicator = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Indicator>): JSX.Element => (
	<Nude.Indicator {...props} className={cn('size-2 shrink-0 rounded-full bg-current', className)} />
)
const contentComponents = { Frame: TooltipFrame, Label, Value, Row, Indicator, Heading: TooltipLabel }
const TooltipContent = ({ components, ...props }: Nude.TooltipContentProps): JSX.Element => (
	<Nude.TooltipContent {...props} components={{ ...contentComponents, ...components }} />
)
const LegendContent = ({ className, components, ...props }: Nude.LegendContentProps): JSX.Element => (
	<Nude.LegendContent
		{...props}
		className={cn('flex flex-wrap justify-center gap-4 font-mono text-xs', className)}
		components={{ ...contentComponents, ...components }}
	/>
)

export {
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
}
export type { ChartConfig, ChartContextValue } from '@journ/nude/chart-parts'
