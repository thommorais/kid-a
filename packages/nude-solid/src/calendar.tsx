import { addMonths, formatMonthYear, startOfMonth } from '@journ/fitter-happier/month'
import type { JSX } from '@solidjs/web'
import {
	createContext,
	createMemo,
	createSignal,
	For,
	omit,
	onSettled,
	Show,
	useContext,
	type Accessor,
	type ParentProps,
} from 'solid-js'
import { createControllable } from './controllable.js'
import { createSessionState } from './lib/open-session.js'
import { composeEventHandlers } from './events.js'
import {
	YEAR_PAGE_SIZE,
	cellState,
	isInRange,
	isSameDay,
	isSameMonth,
	monthGrid,
	pageStep,
	yearPageStart,
	type CalendarCellState,
	type CalendarRange,
	type CalendarView,
	type Weekday,
} from './lib/calendar-math.js'

type CalendarState = {
	readonly selected: Date | null
	readonly range?: CalendarRange | null
	readonly month: Date
	readonly view: CalendarView
}

type CalendarActions = {
	select: (date: Date) => void
	showMonth: (month: Date) => void
	showView: (view: CalendarView) => void
	previous: () => void
	next: () => void
}

type CalendarMeta = {
	readonly locale?: string
	readonly weekStartsOn: Weekday
}

type CalendarContextValue = {
	state: CalendarState
	actions: CalendarActions
	meta: CalendarMeta
}

const Context = createContext<CalendarContextValue | null>(null, { name: 'Calendar.Provider or Calendar.Root' })

const useCalendar = (): CalendarContextValue => {
	const value = useContext(Context)
	if (value === null) throw new Error('Must be rendered inside Calendar.Provider or Calendar.Root')
	return value
}

const Provider = (props: ParentProps<CalendarContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

type CalendarNavigation = {
	month: Accessor<Date>
	view: Accessor<CalendarView>
	navigation: Pick<CalendarActions, 'showMonth' | 'showView' | 'previous' | 'next'>
}

const createCalendarNavigation = (
	initialMonth: Accessor<Date>,
	initialView: CalendarView = 'days',
	session: Accessor<number> = () => 0,
): CalendarNavigation => {
	const [state, update] = createSessionState(session, () => ({
		month: startOfMonth(initialMonth()),
		view: initialView,
	}))

	return {
		month: () => state().month,
		view: () => state().view,
		navigation: {
			showMonth: next => update(current => ({ ...current, month: startOfMonth(next) })),
			showView: next => update(current => ({ ...current, view: next })),
			previous: () => update(current => ({ ...current, month: addMonths(current.month, -pageStep(current.view)) })),
			next: () => update(current => ({ ...current, month: addMonths(current.month, pageStep(current.view)) })),
		},
	}
}

const createToday = (): Accessor<Date | null> => {
	const [today, setToday] = createSignal<Date | null>(null)
	onSettled(() => {
		const now = new Date()
		setToday(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
	})
	return today
}

const DEFAULT_LOCALE = 'en'

type CalendarProps = ParentProps<{
	value?: Date | null
	defaultValue?: Date | null
	onValueChange?: (date: Date) => void
	defaultMonth?: Date
	locale?: string
	weekStartsOn?: Weekday
}>

const Root = (props: CalendarProps): JSX.Element => {
	const [selected, setSelected] = createControllable<Date | null>({
		value: () => props.value,
		defaultValue: () => props.defaultValue ?? null,
		onChange: next => {
			if (next) props.onValueChange?.(next)
		},
	})
	const { month, view, navigation } = createCalendarNavigation(() => props.defaultMonth ?? selected() ?? new Date())

	return (
		<Provider
			state={{
				get selected() {
					return selected()
				},
				get month() {
					return month()
				},
				get view() {
					return view()
				},
			}}
			actions={{
				...navigation,
				select: date => {
					setSelected(date)
					if (!isSameMonth(date, month())) navigation.showMonth(date)
				},
			}}
			meta={{
				get locale() {
					return props.locale ?? DEFAULT_LOCALE
				},
				get weekStartsOn() {
					return props.weekStartsOn ?? 0
				},
			}}
		>
			{props.children}
		</Provider>
	)
}

type DivProps = JSX.HTMLAttributes<HTMLDivElement>

const Frame = (props: DivProps): JSX.Element => <div {...props} data-slot='calendar' />

const Header = (props: DivProps): JSX.Element => <div {...props} data-slot='calendar-header' />

type HeadingProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onClick'> & {
	onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>
}

const Heading = (props: HeadingProps): JSX.Element => {
	const context = useCalendar()
	const label = createMemo(() => {
		const { month, view } = context.state
		if (view === 'days') return formatMonthYear(month, context.meta.locale)
		if (view === 'months') return String(month.getFullYear())
		const start = yearPageStart(month)
		return `${start} – ${start + YEAR_PAGE_SIZE - 1}`
	})

	return (
		<button
			type='button'
			{...omit(props, 'onClick')}
			data-slot='calendar-heading'
			aria-live='polite'
			disabled={context.state.view === 'years'}
			onClick={event =>
				composeEventHandlers(props.onClick, () =>
					context.actions.showView(context.state.view === 'days' ? 'months' : 'years'),
				)(event)
			}
		>
			{label()}
		</button>
	)
}

type StepProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
	onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>
}

const Previous = (props: StepProps): JSX.Element => {
	const context = useCalendar()
	return (
		<button
			type='button'
			aria-label='Previous'
			{...omit(props, 'onClick')}
			data-slot='calendar-previous'
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.previous())(event)}
		/>
	)
}

const Next = (props: StepProps): JSX.Element => {
	const context = useCalendar()
	return (
		<button
			type='button'
			aria-label='Next'
			{...omit(props, 'onClick')}
			data-slot='calendar-next'
			onClick={event => composeEventHandlers(props.onClick, () => context.actions.next())(event)}
		/>
	)
}

type GridProps<Slot extends string> = Omit<DivProps, 'children'> & {
	classNames?: Partial<Record<Slot, (state: CalendarCellState) => string>>
}

type WeekdaysProps = Omit<DivProps, 'children'> & { classNames?: { weekday?: string } }

const Weekdays = (props: WeekdaysProps): JSX.Element => {
	const context = useCalendar()
	const names = createMemo(() => {
		const format = new Intl.DateTimeFormat(context.meta.locale, { weekday: 'short' })
		return monthGrid(context.state.month, context.meta.weekStartsOn)
			.slice(0, 7)
			.map(date => format.format(date))
	})

	return (
		<Show when={context.state.view === 'days'}>
			<div {...omit(props, 'classNames')} data-slot='calendar-weekdays' aria-hidden='true'>
				<For each={names()}>
					{name => (
						<span data-slot='calendar-weekday' class={props.classNames?.weekday}>
							{name}
						</span>
					)}
				</For>
			</div>
		</Show>
	)
}

const Days = (props: GridProps<'day'>): JSX.Element => {
	const context = useCalendar()
	const today = createToday()
	const grid = createMemo(() => monthGrid(context.state.month, context.meta.weekStartsOn))
	const format = createMemo(() => new Intl.DateTimeFormat(context.meta.locale, { dateStyle: 'full' }))
	const isEdge = (date: Date) => {
		const { range, selected } = context.state
		return range ? isSameDay(date, range.from) || isSameDay(date, range.to) : isSameDay(date, selected)
	}

	return (
		<Show when={context.state.view === 'days'}>
			<div {...omit(props, 'classNames')} data-slot='calendar-days'>
				<For each={grid()} keyed={false}>
					{date => {
						const edge = () => isEdge(date())
						const isToday = () => isSameDay(date(), today())
						const current = () => cellState(edge(), isToday(), isInRange(date(), context.state.range))
						return (
							<button
								type='button'
								data-slot='calendar-day'
								data-state={current()}
								aria-label={format().format(date())}
								aria-pressed={edge() ? 'true' : 'false'}
								aria-current={isToday() ? 'date' : undefined}
								data-outside={date().getMonth() !== context.state.month.getMonth() ? 'true' : 'false'}
								class={props.classNames?.day?.(current())}
								onClick={() => context.actions.select(date())}
							>
								{date().getDate()}
							</button>
						)
					}}
				</For>
			</div>
		</Show>
	)
}

const Months = (props: GridProps<'month'>): JSX.Element => {
	const context = useCalendar()
	const today = createToday()
	const months = createMemo(() => {
		const year = context.state.month.getFullYear()
		return Array.from({ length: 12 }, (_, index) => new Date(year, index, 1))
	})
	const format = createMemo(() => new Intl.DateTimeFormat(context.meta.locale, { month: 'short' }))

	return (
		<Show when={context.state.view === 'months'}>
			<div {...omit(props, 'classNames')} data-slot='calendar-months'>
				<For each={months()} keyed={false}>
					{date => {
						const selected = () => isSameMonth(date(), context.state.selected)
						const current = () => cellState(selected(), isSameMonth(date(), today()))
						return (
							<button
								type='button'
								data-slot='calendar-month'
								data-state={current()}
								aria-pressed={selected() ? 'true' : 'false'}
								class={props.classNames?.month?.(current())}
								onClick={() => {
									context.actions.showMonth(date())
									context.actions.showView('days')
								}}
							>
								{format().format(date())}
							</button>
						)
					}}
				</For>
			</div>
		</Show>
	)
}

const Years = (props: GridProps<'year'>): JSX.Element => {
	const context = useCalendar()
	const today = createToday()
	const years = createMemo(() => {
		const start = yearPageStart(context.state.month)
		return Array.from({ length: YEAR_PAGE_SIZE }, (_, index) => start + index)
	})

	return (
		<Show when={context.state.view === 'years'}>
			<div {...omit(props, 'classNames')} data-slot='calendar-years'>
				<For each={years()} keyed={false}>
					{year => {
						const selected = () => context.state.selected?.getFullYear() === year()
						const current = () => cellState(selected(), today()?.getFullYear() === year())
						return (
							<button
								type='button'
								data-slot='calendar-year'
								data-state={current()}
								aria-pressed={selected() ? 'true' : 'false'}
								class={props.classNames?.year?.(current())}
								onClick={() => {
									context.actions.showMonth(new Date(year(), context.state.month.getMonth(), 1))
									context.actions.showView('months')
								}}
							>
								{year()}
							</button>
						)
					}}
				</For>
			</div>
		</Show>
	)
}

const Calendar = { Provider, Root, Frame, Header, Heading, Previous, Next, Weekdays, Days, Months, Years }

export { Calendar, YEAR_PAGE_SIZE, createCalendarNavigation, useCalendar }
export type {
	CalendarActions,
	CalendarCellState,
	CalendarContextValue,
	CalendarMeta,
	CalendarNavigation,
	CalendarProps,
	CalendarRange,
	CalendarState,
	CalendarView,
	Weekday,
}
