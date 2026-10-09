'use client'

import { addMonths, formatMonthYear, startOfMonth } from '@journ/fitter-happier/month'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { useState, useSyncExternalStore, type ComponentPropsWithRef, type ReactNode, type JSX } from 'react'
import type { IconButtonProps } from './icon-button'
import { StepButton } from './step-button'
import type { Styled } from './styled'

type CalendarView = 'days' | 'months' | 'years'
type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** A range being picked: `to` stays null until the second click. */
type CalendarRange = { from: Date; to: Date | null }

type CalendarState = {
	selected: Date | null
	/** When set, days show as a range instead of a single selection. */
	range?: CalendarRange | null
	month: Date
	view: CalendarView
}

type CalendarActions = {
	select: (date: Date) => void
	showMonth: (month: Date) => void
	showView: (view: CalendarView) => void
	previous: () => void
	next: () => void
}

type CalendarMeta = {
	locale?: string
	weekStartsOn: Weekday
}

type CalendarContextValue = {
	state: CalendarState
	actions: CalendarActions
	meta: CalendarMeta
}

/** What a day, month or year cell is right now. Also set as its `data-state`. */
type CalendarCellState = 'idle' | 'today' | 'selected' | 'inRange'

const YEAR_PAGE_SIZE = 12

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
const isSameDay = (a: Date, b: Date | null) => b !== null && dayKey(a) === dayKey(b)
const isSameMonth = (a: Date, b: Date | null) =>
	b !== null && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
const yearPageStart = (month: Date) => Math.floor(month.getFullYear() / YEAR_PAGE_SIZE) * YEAR_PAGE_SIZE

const monthGrid = (month: Date, weekStartsOn: Weekday) => {
	const offset = (month.getDay() - weekStartsOn + 7) % 7
	return Array.from({ length: 42 }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - offset + 1))
}

const noopSubscribe = () => () => undefined

const useToday = (): Date | null => {
	const key = useSyncExternalStore(
		noopSubscribe,
		() => dayKey(new Date()),
		() => null,
	)
	if (key === null) return null
	const [year, month, date] = key.split('-').map(Number)
	return new Date(year ?? 0, month ?? 0, date ?? 1)
}

const [CalendarContext, useCalendarContext] = createRequiredContext<CalendarContextValue>(
	'Calendar.Provider or Calendar.Root',
)
const useCalendar: () => CalendarContextValue = useCalendarContext

type ProviderProps = CalendarContextValue & { children?: ReactNode }

const Provider = ({ state, actions, meta, children }: ProviderProps): JSX.Element => (
	<CalendarContext value={{ state, actions, meta }}>{children}</CalendarContext>
)

type CalendarNavigation = {
	month: Date
	view: CalendarView
	navigation: Pick<CalendarActions, 'showMonth' | 'showView' | 'previous' | 'next'>
}

/** Month, view and paging shared by every calendar-based picker. */
const useCalendarNavigation = (initialMonth: Date, initialView: CalendarView = 'days'): CalendarNavigation => {
	const [month, setMonth] = useState(() => startOfMonth(initialMonth))
	const [view, setView] = useState<CalendarView>(initialView)
	const step = view === 'days' ? 1 : view === 'months' ? 12 : 12 * YEAR_PAGE_SIZE

	const navigation = {
		showMonth: (next: Date) => setMonth(startOfMonth(next)),
		showView: setView,
		previous: () => setMonth(addMonths(month, -step)),
		next: () => setMonth(addMonths(month, step)),
	}

	return { month, view, navigation }
}

/** A fixed default keeps server and client output identical; pass `locale` to localize. */
const DEFAULT_LOCALE = 'en'

type RootProps = {
	value?: Date | null
	defaultValue?: Date | null
	onValueChange?: (date: Date) => void
	defaultMonth?: Date
	locale?: string
	weekStartsOn?: Weekday
	children?: ReactNode
}

const Root = ({
	value,
	defaultValue = null,
	onValueChange,
	defaultMonth,
	locale = DEFAULT_LOCALE,
	weekStartsOn = 0,
	children,
}: RootProps): JSX.Element => {
	const [selected, setSelected] = useControllableState(value, defaultValue, onValueChange)
	const { month, view, navigation } = useCalendarNavigation(defaultMonth ?? selected ?? new Date())

	const actions: CalendarActions = {
		...navigation,
		select: date => {
			setSelected(date)
			if (!isSameMonth(date, month)) navigation.showMonth(date)
		},
	}

	return (
		<Provider state={{ selected, month, view }} actions={actions} meta={{ locale, weekStartsOn }}>
			{children}
		</Provider>
	)
}

const Frame: Styled<'div'> = props => <div data-slot='calendar' {...props} />

const Header: Styled<'div'> = props => <div data-slot='calendar-header' {...props} />

const Heading = ({ onClick, ...props }: Omit<ComponentPropsWithRef<'button'>, 'children'>): JSX.Element => {
	const { state, actions, meta } = useCalendar()
	const start = yearPageStart(state.month)

	const label =
		state.view === 'days'
			? formatMonthYear(state.month, meta.locale)
			: state.view === 'months'
				? String(state.month.getFullYear())
				: `${start} – ${start + YEAR_PAGE_SIZE - 1}`

	return (
		<button
			type='button'
			data-slot='calendar-heading'
			aria-live='polite'
			disabled={state.view === 'years'}
			{...props}
			onClick={event => {
				onClick?.(event)
				actions.showView(state.view === 'days' ? 'months' : 'years')
			}}
		>
			{label}
		</button>
	)
}

const Previous = (props: IconButtonProps): JSX.Element => {
	const { actions } = useCalendar()
	return <StepButton data-slot='calendar-previous' aria-label='Previous' {...props} onStep={actions.previous} />
}

const Next = (props: IconButtonProps): JSX.Element => {
	const { actions } = useCalendar()
	return <StepButton data-slot='calendar-next' aria-label='Next' {...props} onStep={actions.next} />
}

const cellState = (selected: boolean, today: boolean, inRange = false): CalendarCellState =>
	selected ? 'selected' : inRange ? 'inRange' : today ? 'today' : 'idle'

const isInRange = (date: Date, range: CalendarRange | null | undefined) =>
	range?.to != null && date.getTime() > range.from.getTime() && date.getTime() < range.to.getTime()

type GridProps<Slot extends string> = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
	classNames?: Partial<Record<Slot, (state: CalendarCellState) => string>>
}

type WeekdaysProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
	classNames?: { weekday?: string }
}

const Weekdays = ({ classNames, ...props }: WeekdaysProps): ReactNode => {
	const { state, meta } = useCalendar()
	if (state.view !== 'days') return null
	const format = new Intl.DateTimeFormat(meta.locale, { weekday: 'short' })

	return (
		<div data-slot='calendar-weekdays' aria-hidden {...props}>
			{monthGrid(state.month, meta.weekStartsOn)
				.slice(0, 7)
				.map(date => (
					<span key={date.getDay()} data-slot='calendar-weekday' className={classNames?.weekday}>
						{format.format(date)}
					</span>
				))}
		</div>
	)
}

const Days = ({ classNames, ...props }: GridProps<'day'>): ReactNode => {
	const { state, actions, meta } = useCalendar()
	const today = useToday()
	if (state.view !== 'days') return null
	const format = new Intl.DateTimeFormat(meta.locale, { dateStyle: 'full' })
	const isEdge = (date: Date) =>
		state.range ? isSameDay(date, state.range.from) || isSameDay(date, state.range.to) : isSameDay(date, state.selected)

	return (
		<div data-slot='calendar-days' {...props}>
			{monthGrid(state.month, meta.weekStartsOn).map(date => {
				const current = cellState(isEdge(date), isSameDay(date, today), isInRange(date, state.range))

				return (
					<button
						key={dayKey(date)}
						type='button'
						data-slot='calendar-day'
						data-state={current}
						aria-label={format.format(date)}
						aria-pressed={isEdge(date)}
						aria-current={isSameDay(date, today) ? 'date' : undefined}
						data-outside={date.getMonth() !== state.month.getMonth()}
						onClick={() => actions.select(date)}
						className={classNames?.day?.(current)}
					>
						{date.getDate()}
					</button>
				)
			})}
		</div>
	)
}

const Months = ({ classNames, ...props }: GridProps<'month'>): ReactNode => {
	const { state, actions, meta } = useCalendar()
	const today = useToday()
	if (state.view !== 'months') return null
	const format = new Intl.DateTimeFormat(meta.locale, { month: 'short' })
	const year = state.month.getFullYear()

	return (
		<div data-slot='calendar-months' {...props}>
			{Array.from({ length: 12 }, (_, index) => new Date(year, index, 1)).map(date => {
				const current = cellState(isSameMonth(date, state.selected), isSameMonth(date, today))

				return (
					<button
						key={date.getMonth()}
						type='button'
						data-slot='calendar-month'
						data-state={current}
						aria-pressed={isSameMonth(date, state.selected)}
						onClick={() => {
							actions.showMonth(date)
							actions.showView('days')
						}}
						className={classNames?.month?.(current)}
					>
						{format.format(date)}
					</button>
				)
			})}
		</div>
	)
}

const Years = ({ classNames, ...props }: GridProps<'year'>): ReactNode => {
	const { state, actions } = useCalendar()
	const today = useToday()
	if (state.view !== 'years') return null
	const start = yearPageStart(state.month)

	return (
		<div data-slot='calendar-years' {...props}>
			{Array.from({ length: YEAR_PAGE_SIZE }, (_, index) => start + index).map(year => {
				const current = cellState(state.selected?.getFullYear() === year, today?.getFullYear() === year)

				return (
					<button
						key={year}
						type='button'
						data-slot='calendar-year'
						data-state={current}
						aria-pressed={state.selected?.getFullYear() === year}
						onClick={() => {
							actions.showMonth(new Date(year, state.month.getMonth(), 1))
							actions.showView('months')
						}}
						className={classNames?.year?.(current)}
					>
						{year}
					</button>
				)
			})}
		</div>
	)
}

export {
	YEAR_PAGE_SIZE,
	Provider,
	Root,
	Frame,
	Header,
	Heading,
	Previous,
	Next,
	Weekdays,
	Days,
	Months,
	Years,
	useCalendar,
	useCalendarNavigation,
}
export type {
	CalendarActions,
	CalendarCellState,
	CalendarContextValue,
	CalendarMeta,
	CalendarRange,
	CalendarState,
	CalendarView,
	RootProps,
	Weekday,
}
