import type { JSX } from '@solidjs/web'
import {
	For,
	Show,
	createContext,
	createMemo,
	createSignal,
	omit,
	onSettled,
	useContext,
	type ParentProps,
} from 'solid-js'
import { composeEventHandlers } from './events.js'
import { part } from './part.jsx'
import { assignRef } from './lib/refs.js'
import { domainFor, numeric, pieArc, scaleY, type ChartDatum } from './lib/chart-layout.js'

type ChartConfig = Readonly<Record<string, { label: JSX.Element; color?: string }>>
type ChartEntry = { dataKey: string; name?: string; value: number; color?: string }
type ChartContextValue = {
	state: {
		readonly config: ChartConfig
		readonly active: boolean
		readonly label?: JSX.Element
		readonly payload: readonly ChartEntry[]
	}
	actions: { activate: (payload: readonly ChartEntry[], label?: JSX.Element) => void; clear: () => void }
	meta: Record<string, never>
}
const Context = createContext<ChartContextValue>()
const useChart = (): ChartContextValue => useContext(Context)
const Provider = (props: ParentProps<ChartContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)
const Root = (props: ParentProps<{ config: ChartConfig }>): JSX.Element => {
	const [tooltip, setTooltip] = createSignal<{ active: boolean; payload: readonly ChartEntry[]; label?: JSX.Element }>({
		active: false,
		payload: [],
	})
	return (
		<Provider
			state={{
				get config() {
					return props.config
				},
				get active() {
					return tooltip().active
				},
				get label() {
					return tooltip().label
				},
				get payload() {
					return tooltip().payload
				},
			}}
			actions={{
				activate: (payload, label) => setTooltip({ active: true, payload, label }),
				clear: () => setTooltip({ active: false, payload: [] }),
			}}
			meta={{}}
		>
			{props.children}
		</Provider>
	)
}
const Frame = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => {
	const chart = useChart()
	const colors = () =>
		Object.fromEntries(
			Object.entries(chart.state.config)
				.filter(([, value]) => value.color)
				.map(([key, value]) => [`--color-${key}`, value.color]),
		)
	return (
		<div
			{...omit(props, 'style')}
			data-slot='chart'
			style={
				typeof props.style === 'string'
					? `${Object.entries(colors())
							.map(([key, value]) => `${key}:${value}`)
							.join(';')};${props.style}`
					: ({ ...colors(), ...props.style } as JSX.CSSProperties)
			}
		/>
	)
}
const SizeContext = createContext<{ readonly width: number; readonly height: number } | null>(null)
const Container = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => {
	let element: HTMLDivElement | undefined
	const [size, setSize] = createSignal({ width: 640, height: 320 })
	onSettled(() => {
		if (!element) return
		const measure = () => {
			const rect = element!.getBoundingClientRect()
			if (rect.width > 0 && rect.height > 0) setSize({ width: rect.width, height: rect.height })
		}
		measure()
		if (typeof ResizeObserver === 'undefined') return
		const observer = new ResizeObserver(measure)
		observer.observe(element)
		return () => observer.disconnect()
	})
	return (
		<SizeContext
			value={{
				get width() {
					return size().width
				},
				get height() {
					return size().height
				},
			}}
		>
			<div
				{...omit(props, 'ref')}
				ref={next => {
					assignRef(props.ref, next)
					element = next
				}}
				data-slot='chart-container'
			/>
		</SizeContext>
	)
}
type PlotContextValue = {
	readonly data: readonly ChartDatum[]
	readonly keys: readonly string[]
	readonly width: number
	readonly height: number
	readonly left: number
	readonly top: number
	readonly plotWidth: number
	readonly plotHeight: number
	readonly domain: readonly [number, number]
	x: (index: number) => number
	y: (value: number) => number
}
const PlotContext = createContext<PlotContextValue>()
const usePlot = (): PlotContextValue => useContext(PlotContext)
type PlotProps = Omit<
	JSX.SvgSVGAttributes<SVGSVGElement>,
	'width' | 'height' | 'onKeyDown' | 'onPointerMove' | 'onPointerLeave' | 'onFocus' | 'onBlur'
> & {
	data?: readonly ChartDatum[]
	keys?: readonly string[]
	width?: number
	height?: number
	domain?: readonly [number, number]
	labelKey?: string
	onKeyDown?: JSX.EventHandler<SVGSVGElement, KeyboardEvent>
	onPointerMove?: JSX.EventHandler<SVGSVGElement, PointerEvent>
	onPointerLeave?: JSX.EventHandler<SVGSVGElement, PointerEvent>
	onFocus?: JSX.EventHandler<SVGSVGElement, FocusEvent>
	onBlur?: JSX.EventHandler<SVGSVGElement, FocusEvent>
}
const Plot = (props: PlotProps): JSX.Element => {
	const chart = useChart()
	const size = useContext(SizeContext)
	let active = -1
	const domain = createMemo(
		() => props.domain ?? domainFor(props.data ?? [], props.keys ?? Object.keys(chart.state.config)),
	)
	const layout: PlotContextValue = {
		get data() {
			return props.data ?? []
		},
		get keys() {
			return props.keys ?? Object.keys(chart.state.config)
		},
		get width() {
			return Math.max(120, props.width ?? size?.width ?? 640)
		},
		get height() {
			return Math.max(80, props.height ?? size?.height ?? 320)
		},
		left: 44,
		top: 16,
		get plotWidth() {
			return this.width - 60
		},
		get plotHeight() {
			return this.height - 52
		},
		get domain() {
			return domain()
		},
		x: index => layout.left + ((index + 0.5) * layout.plotWidth) / Math.max(1, layout.data.length),
		y: value => scaleY(value, domain(), layout.top, layout.plotHeight),
	}
	const activate = (index: number) => {
		const row = layout.data[index]
		if (!row) return
		active = index
		chart.actions.activate(
			layout.keys.map(key => ({ dataKey: key, value: numeric(row[key]), color: chart.state.config[key]?.color })),
			String(row[props.labelKey ?? 'name'] ?? row.month ?? index + 1),
		)
	}
	return (
		<PlotContext value={layout}>
			<svg
				{...omit(
					props,
					'data',
					'keys',
					'width',
					'height',
					'domain',
					'labelKey',
					'onKeyDown',
					'onPointerMove',
					'onPointerLeave',
					'onFocus',
					'onBlur',
				)}
				width={props.width ?? '100%'}
				height={props.height ?? 320}
				data-slot='chart-plot'
				role={props.role ?? 'img'}
				tabindex={props.tabindex ?? 0}
				viewBox={`0 0 ${layout.width} ${layout.height}`}
				onPointerMove={event =>
					composeEventHandlers(props.onPointerMove, () => {
						if (!layout.data.length) return
						const rect = event.currentTarget.getBoundingClientRect()
						const x = ((event.clientX - rect.left) * layout.width) / Math.max(1, rect.width)
						activate(
							Math.max(
								0,
								Math.min(
									layout.data.length - 1,
									Math.floor(((x - layout.left) / layout.plotWidth) * layout.data.length),
								),
							),
						)
					})(event)
				}
				onPointerLeave={event => composeEventHandlers(props.onPointerLeave, chart.actions.clear)(event)}
				onFocus={event =>
					composeEventHandlers(props.onFocus, () => {
						if (event.target === event.currentTarget) activate(0)
					})(event)
				}
				onBlur={event =>
					composeEventHandlers(props.onBlur, () => {
						if (!event.currentTarget.contains(event.relatedTarget as Node | null)) chart.actions.clear()
					})(event)
				}
				onKeyDown={event =>
					composeEventHandlers(props.onKeyDown, () => {
						if (event.target !== event.currentTarget || !layout.data.length) return
						if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
							event.preventDefault()
							activate(
								event.key === 'Home'
									? 0
									: event.key === 'End'
										? layout.data.length - 1
										: (active + (event.key === 'ArrowRight' ? 1 : -1) + layout.data.length) % layout.data.length,
							)
						}
						if (event.key === 'Escape') chart.actions.clear()
					})(event)
				}
			/>
		</PlotContext>
	)
}
type SeriesProps = Omit<JSX.IntrinsicElements['g'], 'children'> & {
	dataKey: string
	seriesIndex?: number
	seriesCount?: number
}
const Bar = (props: SeriesProps): JSX.Element => {
	const plot = usePlot()
	const chart = useChart()
	const width = () => ((plot.plotWidth / Math.max(1, plot.data.length)) * 0.75) / Math.max(1, props.seriesCount ?? 1)
	return (
		<g
			{...omit(props, 'dataKey', 'seriesIndex', 'seriesCount')}
			data-slot='chart-bar'
			fill={props.fill ?? chart.state.config[props.dataKey]?.color}
		>
			<For each={plot.data}>
				{(row, index) => (
					<rect
						x={
							plot.x(index()) - (width() * Math.max(1, props.seriesCount ?? 1)) / 2 + width() * (props.seriesIndex ?? 0)
						}
						y={Math.min(plot.y(numeric(row[props.dataKey])), plot.y(0))}
						width={Math.max(0, width() - 2)}
						height={Math.abs(plot.y(numeric(row[props.dataKey])) - plot.y(0))}
					/>
				)}
			</For>
		</g>
	)
}
const seriesPath = (plot: PlotContextValue, key: string) =>
	plot.data.map((row, index) => `${index ? 'L' : 'M'}${plot.x(index)},${plot.y(numeric(row[key]))}`).join(' ')
const Line = (props: SeriesProps): JSX.Element => {
	const plot = usePlot()
	const chart = useChart()
	return (
		<g
			{...omit(props, 'dataKey', 'seriesIndex', 'seriesCount')}
			data-slot='chart-line'
			stroke={props.stroke ?? chart.state.config[props.dataKey]?.color}
		>
			<path d={seriesPath(plot, props.dataKey)} fill='none' />
		</g>
	)
}
const Area = (props: SeriesProps): JSX.Element => {
	const plot = usePlot()
	const chart = useChart()
	return (
		<g
			{...omit(props, 'dataKey', 'seriesIndex', 'seriesCount')}
			data-slot='chart-area'
			fill={props.fill ?? chart.state.config[props.dataKey]?.color}
		>
			<Show when={plot.data.length}>
				<path
					d={`${seriesPath(plot, props.dataKey)} L${plot.x(plot.data.length - 1)},${plot.y(0)} L${plot.x(0)},${plot.y(0)} Z`}
				/>
			</Show>
		</g>
	)
}
type AxisProps = JSX.IntrinsicElements['g'] & {
	dataKey?: string
	tickFormatter?: (value: string | number) => string
	ticks?: number
}
const XAxis = (props: AxisProps): JSX.Element => {
	const plot = usePlot()
	return (
		<g {...omit(props, 'dataKey', 'tickFormatter', 'ticks')} data-slot='chart-x-axis'>
			<For each={plot.data}>
				{(row, index) => (
					<text x={plot.x(index())} y={plot.height - 12} text-anchor='middle'>
						{props.tickFormatter
							? props.tickFormatter(String(row[props.dataKey ?? 'name'] ?? row.month ?? index() + 1))
							: String(row[props.dataKey ?? 'name'] ?? row.month ?? index() + 1)}
					</text>
				)}
			</For>
		</g>
	)
}
const YAxis = (props: AxisProps): JSX.Element => {
	const plot = usePlot()
	const ticks = () =>
		Array.from(
			{ length: Math.max(2, props.ticks ?? 5) },
			(_, index) => plot.domain[0] + (index * (plot.domain[1] - plot.domain[0])) / (Math.max(2, props.ticks ?? 5) - 1),
		)
	return (
		<g {...omit(props, 'dataKey', 'tickFormatter', 'ticks')} data-slot='chart-y-axis'>
			<For each={ticks()}>
				{value => (
					<text x={plot.left - 8} y={plot.y(value)} text-anchor='end' dominant-baseline='middle'>
						{props.tickFormatter ? props.tickFormatter(value) : Number(value.toFixed(2))}
					</text>
				)}
			</For>
		</g>
	)
}
const CartesianGrid = (props: JSX.IntrinsicElements['g'] & { ticks?: number }): JSX.Element => {
	const plot = usePlot()
	const ticks = () =>
		Array.from(
			{ length: Math.max(2, props.ticks ?? 5) },
			(_, index) => plot.domain[0] + (index * (plot.domain[1] - plot.domain[0])) / (Math.max(2, props.ticks ?? 5) - 1),
		)
	return (
		<g {...omit(props, 'ticks')} data-slot='chart-grid'>
			<For each={ticks()}>
				{value => <line x1={plot.left} x2={plot.width - 16} y1={plot.y(value)} y2={plot.y(value)} />}
			</For>
		</g>
	)
}
type PieProps = JSX.IntrinsicElements['g'] & {
	data: readonly ChartDatum[]
	dataKey: string
	nameKey?: string
	innerRadius?: number
	outerRadius?: number
}
const Pie = (props: PieProps): JSX.Element => {
	const plot = usePlot()
	const chart = useChart()
	const slices = createMemo(() => {
		const values = props.data.map(row => Math.max(0, numeric(row[props.dataKey])))
		const total = values.reduce((sum, value) => sum + value, 0)
		return props.data.map((row, index) => {
			const start =
				(values.slice(0, index).reduce((sum, value) => sum + value, 0) / (total || 1)) * Math.PI * 2 - Math.PI / 2
			const end = start + (values[index]! / (total || 1)) * (Math.PI * 2 - 0.00001)
			const key = String(row[props.nameKey ?? 'name'] ?? index)
			return {
				key,
				value: values[index]!,
				path: pieArc(
					start,
					end,
					Math.max(1, props.outerRadius ?? Math.min(plot.width, plot.height) * 0.4),
					Math.max(0, props.innerRadius ?? 0),
					plot.width / 2,
					plot.height / 2,
				),
			}
		})
	})
	return (
		<g {...omit(props, 'data', 'dataKey', 'nameKey', 'innerRadius', 'outerRadius')} data-slot='chart-pie'>
			<For each={slices().filter(slice => slice.value > 0)}>
				{slice => (
					<path
						d={slice.path}
						fill={chart.state.config[slice.key]?.color}
						tabindex={0}
						role='img'
						aria-label={`${typeof chart.state.config[slice.key]?.label === 'string' ? chart.state.config[slice.key]?.label : slice.key}: ${slice.value}`}
						onFocus={() =>
							chart.actions.activate([
								{ dataKey: slice.key, value: slice.value, color: chart.state.config[slice.key]?.color },
							])
						}
						onPointerMove={() =>
							chart.actions.activate([
								{ dataKey: slice.key, value: slice.value, color: chart.state.config[slice.key]?.color },
							])
						}
						onPointerLeave={chart.actions.clear}
						onBlur={chart.actions.clear}
					/>
				)}
			</For>
		</g>
	)
}
const TooltipFrame = part('div', 'chart-tooltip')
const TooltipLabel = part('div', 'chart-tooltip-label')
const Row = part('div', 'chart-row')
const Label = part('span', 'chart-label')
const Value = part('span', 'chart-value')
const Indicator = part('span', 'chart-indicator', { 'aria-hidden': 'true' })
type ContentComponents = Partial<{
	Frame: typeof TooltipFrame
	Heading: typeof TooltipLabel
	Row: typeof Row
	Label: typeof Label
	Value: typeof Value
	Indicator: typeof Indicator
}>
type TooltipContentProps = JSX.HTMLAttributes<HTMLDivElement> & {
	components?: ContentComponents
	valueFormatter?: (value: number) => JSX.Element
}
const Tooltip = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => {
	const chart = useChart()
	return (
		<Show when={chart.state.active}>
			<div {...props} data-slot='chart-tooltip-container' role='status' />
		</Show>
	)
}
const TooltipContent = (props: TooltipContentProps): JSX.Element => {
	const chart = useChart()
	const Parts = {
		get Frame() {
			return props.components?.Frame ?? TooltipFrame
		},
		get Heading() {
			return props.components?.Heading ?? TooltipLabel
		},
		get Row() {
			return props.components?.Row ?? Row
		},
		get Label() {
			return props.components?.Label ?? Label
		},
		get Value() {
			return props.components?.Value ?? Value
		},
		get Indicator() {
			return props.components?.Indicator ?? Indicator
		},
	}
	return (
		<Parts.Frame {...omit(props, 'components', 'valueFormatter', 'children')}>
			{props.children ?? (
				<>
					<Show when={chart.state.label}>
						<Parts.Heading>{chart.state.label}</Parts.Heading>
					</Show>
					<For each={chart.state.payload}>
						{entry => (
							<Parts.Row>
								<Parts.Indicator
									style={{ 'background-color': entry.color ?? chart.state.config[entry.dataKey]?.color }}
								/>
								<Parts.Label>{chart.state.config[entry.dataKey]?.label ?? entry.name ?? entry.dataKey}</Parts.Label>
								<Parts.Value>{props.valueFormatter ? props.valueFormatter(entry.value) : entry.value}</Parts.Value>
							</Parts.Row>
						)}
					</For>
				</>
			)}
		</Parts.Frame>
	)
}
const LegendContent = (props: JSX.HTMLAttributes<HTMLDivElement> & { components?: ContentComponents }): JSX.Element => {
	const chart = useChart()
	const Parts = {
		get Row() {
			return props.components?.Row ?? Row
		},
		get Label() {
			return props.components?.Label ?? Label
		},
		get Indicator() {
			return props.components?.Indicator ?? Indicator
		},
	}
	return (
		<div {...omit(props, 'components', 'children')} data-slot='chart-legend'>
			{props.children ?? (
				<For each={Object.entries(chart.state.config)}>
					{([key, series]) => (
						<Parts.Row>
							<Parts.Indicator style={{ 'background-color': series.color ?? `var(--color-${key})` }} />
							<Parts.Label>{series.label}</Parts.Label>
						</Parts.Row>
					)}
				</For>
			)}
		</div>
	)
}
const Legend = LegendContent
const Chart = {
	Root,
	Provider,
	Frame,
	Container,
	BarChart: Plot,
	LineChart: Plot,
	AreaChart: Plot,
	ComposedChart: Plot,
	PieChart: Plot,
	Bar,
	Line,
	Area,
	Pie,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	TooltipContent,
	TooltipFrame,
	TooltipLabel,
	Legend,
	LegendContent,
	Row,
	Label,
	Value,
	Indicator,
}
export { Chart, useChart }
export type {
	ChartConfig,
	ChartContextValue,
	ChartDatum,
	ChartEntry,
	PlotProps as ChartPlotProps,
	SeriesProps as ChartSeriesProps,
	PieProps as ChartPieProps,
	TooltipContentProps,
	ContentComponents as ChartContentComponents,
}
