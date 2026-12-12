import { Calendar as Nude, YEAR_PAGE_SIZE, useCalendar } from '@journ/nude-solid/calendar'
import type { ComponentProps, JSX } from '@solidjs/web'
import { cn } from './lib/cn.js'
import { ChevronLeft, ChevronRight } from './lib/icons.jsx'
import { interactive } from './lib/interactive.js'
import { stepButton } from './lib/step-button.jsx'
import { displayHeading } from './lib/text-styles.js'
import { tv } from './lib/tv.js'

const Provider = Nude.Provider
const Root = Nude.Root
const Frame = (props: ComponentProps<typeof Nude.Frame>): JSX.Element => (
	<Nude.Frame {...props} class={cn('flex w-full flex-col gap-3', props.class)} />
)
const Header = (props: ComponentProps<typeof Nude.Header>): JSX.Element => (
	<Nude.Header {...props} class={cn('flex items-center gap-2', props.class)} />
)
const Heading = (props: ComponentProps<typeof Nude.Heading>): JSX.Element => (
	<Nude.Heading
		{...props}
		class={cn(interactive, displayHeading, 'mr-auto -ml-3 rounded-full px-3 py-1 disabled:opacity-100', props.class)}
	/>
)
const Previous = stepButton(Nude.Previous, ChevronLeft)
const Next = stepButton(Nude.Next, ChevronRight)

const cell = tv({
	base: [interactive, 'w-full rounded-full text-base/6 tabular-nums data-[outside=true]:opacity-30 sm:text-sm/6'],
	variants: {
		shape: {
			day: 'aspect-square',
			period: 'h-11',
		},
		state: {
			idle: '',
			today: 'bg-current/10 font-semibold',
			selected: 'bg-journ-coral text-journ-ink font-semibold',
			inRange: 'bg-journ-coral/25',
		},
	},
	defaultVariants: { shape: 'day', state: 'idle' },
})

const Weekdays = (props: Omit<ComponentProps<typeof Nude.Weekdays>, 'classNames'>): JSX.Element => (
	<Nude.Weekdays
		{...props}
		class={cn('grid grid-cols-7', props.class)}
		classNames={{ weekday: 'py-1 text-center font-mono text-xs uppercase opacity-70' }}
	/>
)
const Days = (props: Omit<ComponentProps<typeof Nude.Days>, 'classNames'>): JSX.Element => (
	<Nude.Days
		{...props}
		class={cn('grid grid-cols-7 gap-y-1', props.class)}
		classNames={{ day: state => cell({ state }) }}
	/>
)
const Months = (props: Omit<ComponentProps<typeof Nude.Months>, 'classNames'>): JSX.Element => (
	<Nude.Months
		{...props}
		class={cn('grid grid-cols-3 gap-2', props.class)}
		classNames={{ month: state => cell({ shape: 'period', state, class: 'capitalize' }) }}
	/>
)
const Years = (props: Omit<ComponentProps<typeof Nude.Years>, 'classNames'>): JSX.Element => (
	<Nude.Years
		{...props}
		class={cn('grid grid-cols-3 gap-2', props.class)}
		classNames={{ year: state => cell({ shape: 'period', state }) }}
	/>
)
const Calendar = { Provider, Root, Frame, Header, Heading, Previous, Next, Weekdays, Days, Months, Years }

export { Calendar, YEAR_PAGE_SIZE, useCalendar }
export type {
	CalendarActions,
	CalendarCellState,
	CalendarContextValue,
	CalendarMeta,
	CalendarProps,
	CalendarRange,
	CalendarState,
	CalendarView,
	Weekday,
} from '@journ/nude-solid/calendar'
