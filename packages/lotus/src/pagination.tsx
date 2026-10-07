import { Pagination as Nude } from '@journ/nude/pagination'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { TouchTarget } from './touch-target'
import { selectedWhenCurrent } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const control = cn(
	interactive,
	'inline-flex min-w-10 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm/6 font-medium tabular-nums',
)

const Root: Styled<'nav'> = ({ className, ...props }) => (
	<Nude.Root aria-label='Pagination' {...props} className={cn('flex items-center justify-between gap-3', className)} />
)

const List: Styled<'div'> = ({ className, ...props }) => (
	<Nude.List {...props} className={cn('flex items-center gap-1', className)} />
)

const Previous: Styled<'a'> = ({ className, children = 'Previous', ...props }) => (
	<Nude.Previous {...props} className={cn(control, className)}>
		<TouchTarget>
			<ChevronLeft className='size-4' />
			{children}
		</TouchTarget>
	</Nude.Previous>
)

const Next: Styled<'a'> = ({ className, children = 'Next', ...props }) => (
	<Nude.Next {...props} className={cn(control, className)}>
		<TouchTarget>
			{children}
			<ChevronRight className='size-4' />
		</TouchTarget>
	</Nude.Next>
)

const Page: Styled<'a'> = ({ className, children, ...props }) => (
	<Nude.Page {...props} className={cn(control, selectedWhenCurrent, className)}>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Page>
)

const Gap: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Gap aria-hidden {...props} className={cn('px-2 opacity-60', className)}>
		&hellip;
	</Nude.Gap>
)

const Pagination: {
	Root: typeof Root
	Previous: typeof Previous
	List: typeof List
	Page: typeof Page
	Gap: typeof Gap
	Next: typeof Next
} = { Root, Previous, List, Page, Gap, Next }

export { Pagination }
