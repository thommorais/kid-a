import { Chart as Nude, useChart } from '@journ/nude-solid/chart'
import type { ComponentProps, JSX } from '@solidjs/web'
import { cn } from './lib/cn.js'
import { styledPart } from './lib/styled-part.jsx'
import { displayLabel } from './lib/text-styles.js'
import { raised } from './lib/theme.js'
const Frame = (props: ComponentProps<typeof Nude.Frame>): JSX.Element => (
	<Nude.Frame {...props} class={cn('relative min-w-0 text-xs', props.class)} />
)
const Container = (props: ComponentProps<typeof Nude.Container>): JSX.Element => (
	<Nude.Container {...props} class={cn('h-64 w-full min-w-0 [&>svg]:h-full [&>svg]:w-full', props.class)} />
)
const axis = 'fill-current/70 text-xs'
const XAxis = (props: ComponentProps<typeof Nude.XAxis>): JSX.Element => (
	<Nude.XAxis {...props} class={cn(axis, props.class)} />
)
const YAxis = (props: ComponentProps<typeof Nude.YAxis>): JSX.Element => (
	<Nude.YAxis {...props} class={cn(axis, props.class)} />
)
const CartesianGrid = (props: ComponentProps<typeof Nude.CartesianGrid>): JSX.Element => (
	<Nude.CartesianGrid stroke-dasharray='3 3' {...props} class={cn('stroke-current/10', props.class)} />
)
const Bar = (props: ComponentProps<typeof Nude.Bar>): JSX.Element => (
	<Nude.Bar {...props} fill={props.fill ?? `var(--color-${props.dataKey}, currentColor)`} />
)
const Line = (props: ComponentProps<typeof Nude.Line>): JSX.Element => (
	<Nude.Line stroke-width={2} {...props} stroke={props.stroke ?? `var(--color-${props.dataKey}, currentColor)`} />
)
const Area = (props: ComponentProps<typeof Nude.Area>): JSX.Element => (
	<Nude.Area
		{...props}
		fill={props.fill ?? `var(--color-${props.dataKey}, currentColor)`}
		fill-opacity={props['fill-opacity'] ?? 0.1}
		stroke={props.stroke ?? `var(--color-${props.dataKey}, currentColor)`}
	/>
)
const Pie = (props: ComponentProps<typeof Nude.Pie>): JSX.Element => (
	<Nude.Pie
		fill='currentColor'
		{...props}
		class={cn('[&>path]:stroke-transparent [&>path]:outline-none [&>path]:focus-visible:stroke-current', props.class)}
	/>
)
const Tooltip = (props: ComponentProps<typeof Nude.Tooltip>): JSX.Element => (
	<Nude.Tooltip {...props} class={cn('pointer-events-none absolute top-4 right-4 z-10', props.class)} />
)
const TooltipFrame = styledPart<'div'>(Nude.TooltipFrame, props =>
	cn(raised, 'grid min-w-36 gap-2 rounded-2xl p-4 text-xs', props.class),
)
const TooltipLabel = styledPart<'div'>(Nude.TooltipLabel, props => cn(displayLabel, props.class))
const Row = styledPart<'div'>(Nude.Row, props => cn('flex items-center gap-2', props.class))
const Label = styledPart<'span'>(Nude.Label, props => cn('opacity-70', props.class))
const Value = styledPart<'span'>(Nude.Value, props => cn('ml-auto font-mono tabular-nums', props.class))
const Indicator = styledPart<'span'>(Nude.Indicator, props =>
	cn('size-2 shrink-0 rounded-full bg-current', props.class),
)
const contentComponents = { Frame: TooltipFrame, Heading: TooltipLabel, Row, Label, Value, Indicator }
const TooltipContent = (props: ComponentProps<typeof Nude.TooltipContent>): JSX.Element => (
	<Nude.TooltipContent {...props} components={{ ...contentComponents, ...props.components }} />
)
const LegendContent = (props: ComponentProps<typeof Nude.LegendContent>): JSX.Element => (
	<Nude.LegendContent
		{...props}
		components={{ ...contentComponents, ...props.components }}
		class={cn('flex flex-wrap justify-center gap-4 font-mono text-xs', props.class)}
	/>
)
const Chart = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Frame,
	Container,
	BarChart: Nude.BarChart,
	LineChart: Nude.LineChart,
	AreaChart: Nude.AreaChart,
	ComposedChart: Nude.ComposedChart,
	PieChart: Nude.PieChart,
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
	Legend: LegendContent,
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
	ChartPlotProps,
	ChartSeriesProps,
	ChartPieProps,
	TooltipContentProps,
	ChartContentComponents,
} from '@journ/nude-solid/chart'
