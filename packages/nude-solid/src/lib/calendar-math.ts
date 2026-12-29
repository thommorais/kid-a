type CalendarView = 'days' | 'months' | 'years'
type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6
type CalendarRange = { from: Date; to: Date | null }
type CalendarCellState = 'idle' | 'today' | 'selected' | 'inRange'

const YEAR_PAGE_SIZE = 12

const dayKey = (date: Date): string => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`

const isSameDay = (a: Date, b: Date | null): boolean => b !== null && dayKey(a) === dayKey(b)

const isSameMonth = (a: Date, b: Date | null): boolean =>
	b !== null && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

const yearPageStart = (month: Date): number => Math.floor(month.getFullYear() / YEAR_PAGE_SIZE) * YEAR_PAGE_SIZE

const pageStep = (view: CalendarView): number => (view === 'days' ? 1 : view === 'months' ? 12 : 12 * YEAR_PAGE_SIZE)

const monthGrid = (month: Date, weekStartsOn: Weekday): Date[] => {
	const first = new Date(month.getFullYear(), month.getMonth(), 1)
	const offset = (first.getDay() - weekStartsOn + 7) % 7
	return Array.from({ length: 42 }, (_, index) => new Date(first.getFullYear(), first.getMonth(), index - offset + 1))
}

const isInRange = (date: Date, range: CalendarRange | null | undefined): boolean =>
	range?.to != null && date.getTime() > range.from.getTime() && date.getTime() < range.to.getTime()

const cellState = (selected: boolean, today: boolean, inRange = false): CalendarCellState =>
	selected ? 'selected' : inRange ? 'inRange' : today ? 'today' : 'idle'

const orderRange = (anchor: Date, date: Date): { from: Date; to: Date } =>
	date.getTime() < anchor.getTime() ? { from: date, to: anchor } : { from: anchor, to: date }

export {
	YEAR_PAGE_SIZE,
	cellState,
	dayKey,
	isInRange,
	isSameDay,
	isSameMonth,
	monthGrid,
	orderRange,
	pageStep,
	yearPageStart,
}
export type { CalendarCellState, CalendarRange, CalendarView, Weekday }
