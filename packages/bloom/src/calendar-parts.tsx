'use client'

import * as Nude from '@journ/nude/calendar-parts'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ComponentPropsWithRef, JSX } from 'react'
import type { IconButtonProps } from './icon-button'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { neutral } from './lib/theme'
import { tv } from './lib/tv'
import { stepButton } from './step-button'
import { displayHeading } from './lib/text-styles'

const YEAR_PAGE_SIZE: typeof Nude.YEAR_PAGE_SIZE = Nude.YEAR_PAGE_SIZE
const Provider: typeof Nude.Provider = Nude.Provider
const Root: typeof Nude.Root = Nude.Root
const useCalendar: typeof Nude.useCalendar = Nude.useCalendar
const useCalendarNavigation: typeof Nude.useCalendarNavigation = Nude.useCalendarNavigation

const Frame: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Frame {...props} className={cn('flex w-full flex-col gap-3', className)} />
)

const Header: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Header {...props} className={cn('flex items-center gap-2', className)} />
)

const Heading = ({ className, ...props }: Omit<ComponentPropsWithRef<'button'>, 'children'>): JSX.Element => (
	<Nude.Heading
		{...props}
		className={cn(interactive, displayHeading, 'mr-auto -ml-3 px-3 py-1 disabled:opacity-100', className)}
	/>
)

const Previous = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => (
	<Nude.Previous {...props} {...stepButton(ChevronLeft, { tone, size, className, children })} />
)

const Next = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => (
	<Nude.Next {...props} {...stepButton(ChevronRight, { tone, size, className, children })} />
)

const cell = tv({
	base: [interactive, 'w-full rounded-full text-base/6 tabular-nums data-[outside=true]:opacity-30 sm:text-sm/6'],
	variants: {
		shape: {
			day: 'aspect-square',
			period: 'h-11',
		},
		state: {
			idle: '',
			today: 'font-semibold underline underline-offset-4',
			selected: `${neutral} font-medium`,
			inRange: 'bg-current/8',
		},
	},
	defaultVariants: { shape: 'day', state: 'idle' },
})

type GridProps = Omit<ComponentPropsWithRef<'div'>, 'children'>

const Weekdays = ({ className, ...props }: GridProps): JSX.Element => (
	<Nude.Weekdays
		{...props}
		className={cn('grid grid-cols-7', className)}
		classNames={{ weekday: 'py-1 text-center text-xs opacity-50' }}
	/>
)

const Days = ({ className, ...props }: GridProps): JSX.Element => (
	<Nude.Days
		{...props}
		className={cn('grid grid-cols-7 gap-y-1', className)}
		classNames={{ day: state => cell({ state }) }}
	/>
)

const Months = ({ className, ...props }: GridProps): JSX.Element => (
	<Nude.Months
		{...props}
		className={cn('grid grid-cols-3 gap-2', className)}
		classNames={{ month: state => cell({ shape: 'period', state, class: 'capitalize' }) }}
	/>
)

const Years = ({ className, ...props }: GridProps): JSX.Element => (
	<Nude.Years
		{...props}
		className={cn('grid grid-cols-3 gap-2', className)}
		classNames={{ year: state => cell({ shape: 'period', state }) }}
	/>
)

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
	CalendarContextValue,
	CalendarMeta,
	CalendarRange,
	CalendarState,
	CalendarView,
	RootProps,
	Weekday,
} from '@journ/nude/calendar-parts'
import type { Styled } from '@journ/nude/styled'
