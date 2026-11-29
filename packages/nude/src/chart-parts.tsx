'use client'

import type { ReactNode } from 'react'
import type { Styled } from './styled'
import { createRequiredContext } from '@journ/lift/required-context'
import type { ComponentPropsWithRef, CSSProperties } from 'react'
import * as Recharts from 'recharts'
import { part } from './lib/part'
type ChartConfig = Record<string, { label: ReactNode; color?: string }>
type ChartContextValue = { state: { config: ChartConfig }; actions: Record<string, never>; meta: Record<string, never> }
const [Context, useRequired] = createRequiredContext<ChartContextValue>('Chart.Root')
const useChart: () => ChartContextValue = useRequired
const Provider = ({ children, ...value }: ChartContextValue & { children?: ReactNode }): ReactNode => (
	<Context value={value}>{children}</Context>
)
const Root = ({ config, children }: { config: ChartConfig; children?: ReactNode }): ReactNode => (
	<Provider state={{ config }} actions={{}} meta={{}}>
		{children}
	</Provider>
)
/** Exposes configured series colors as scoped CSS variables without generating CSS text. */
const Frame: Styled<'div'> = ({ style, ...props }) => {
	const { state } = useChart()
	const colors = Object.fromEntries(
		Object.entries(state.config)
			.filter(([, series]) => series.color)
			.map(([key, series]) => [`--color-${key}`, series.color]),
	) as CSSProperties
	return <div data-slot='chart' {...props} style={{ ...colors, ...style }} />
}
const Container: typeof Recharts.ResponsiveContainer = Recharts.ResponsiveContainer
const Tooltip: typeof Recharts.Tooltip = Recharts.Tooltip
const Legend: typeof Recharts.Legend = Recharts.Legend
const TooltipFrame: Styled<'div'> = part('div', 'chart-tooltip')
const TooltipLabel: Styled<'div'> = part('div', 'chart-tooltip-label')
const Row: Styled<'div'> = part('div', 'chart-row')
const Label: Styled<'span'> = part('span', 'chart-label')
const Value: Styled<'span'> = part('span', 'chart-value')
const Indicator: Styled<'span'> = part('span', 'chart-indicator', { 'aria-hidden': true })
type Entry = { dataKey?: string | number; name?: string | number; value?: ReactNode; color?: string; type?: string }
type ContentComponents = Partial<{
	Frame: typeof TooltipFrame
	Label: typeof Label
	Value: typeof Value
	Row: typeof Row
	Indicator: typeof Indicator
	Heading: typeof TooltipLabel
}>
type TooltipContentProps = ComponentPropsWithRef<'div'> & {
	components?: ContentComponents
	active?: boolean
	label?: ReactNode
	payload?: readonly Entry[]
}
const TooltipContent = ({ active, label, payload, children, components, ...props }: TooltipContentProps): ReactNode => {
	const { state } = useChart()
	if (!active || !payload?.length) return null
	const Parts = { Frame: TooltipFrame, Label, Value, Row, Indicator, Heading: TooltipLabel, ...components }
	return (
		<Parts.Frame {...props}>
			{children ?? (
				<>
					<Parts.Heading>{label}</Parts.Heading>
					{payload
						.filter(item => item.type !== 'none')
						.map((item, index) => {
							const config = state.config[String(item.dataKey)] ?? state.config[String(item.name)]
							return (
								<Parts.Row key={index}>
									<Parts.Indicator style={{ backgroundColor: config?.color ?? item.color }} />
									<Parts.Label>{config?.label ?? item.name}</Parts.Label>
									<Parts.Value>{item.value}</Parts.Value>
								</Parts.Row>
							)
						})}
				</>
			)}
		</Parts.Frame>
	)
}
type LegendContentProps = ComponentPropsWithRef<'div'> & { components?: ContentComponents; payload?: readonly Entry[] }
const LegendContent = ({ payload, children, components, ...props }: LegendContentProps): ReactNode => {
	const { state } = useChart()
	const Parts = { Frame: TooltipFrame, Label, Value, Row, Indicator, Heading: TooltipLabel, ...components }
	return (
		<div data-slot='chart-legend' {...props}>
			{children ??
				payload
					?.filter(item => item.type !== 'none')
					.map((item, index) => {
						const config = state.config[String(item.dataKey)] ?? state.config[String(item.value)]
						return (
							<Parts.Row key={index}>
								<Parts.Indicator style={{ backgroundColor: config?.color ?? item.color }} />
								<Parts.Label>{config?.label ?? item.value}</Parts.Label>
							</Parts.Row>
						)
					})}
		</div>
	)
}
// Re-export the renderer once. Style layers never import Recharts.
const AreaChart: typeof Recharts.AreaChart = Recharts.AreaChart
const BarChart: typeof Recharts.BarChart = Recharts.BarChart
const LineChart: typeof Recharts.LineChart = Recharts.LineChart
const PieChart: typeof Recharts.PieChart = Recharts.PieChart
const ComposedChart: typeof Recharts.ComposedChart = Recharts.ComposedChart
const Area: typeof Recharts.Area = Recharts.Area
const Bar: typeof Recharts.Bar = Recharts.Bar
const Line: typeof Recharts.Line = Recharts.Line
const Pie: typeof Recharts.Pie = Recharts.Pie
const Cell: typeof Recharts.Cell = Recharts.Cell
const XAxis: typeof Recharts.XAxis = Recharts.XAxis
const YAxis: typeof Recharts.YAxis = Recharts.YAxis
const CartesianGrid: typeof Recharts.CartesianGrid = Recharts.CartesianGrid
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
export type { ChartConfig, ChartContextValue, TooltipContentProps, LegendContentProps }
