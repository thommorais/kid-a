import { Pagination as Nude } from '@journ/nude/pagination'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { TouchTarget } from './touch-target'
import { selectedWhenCurrent } from './lib/text-styles'

const control = cn(
	interactive,
	'inline-flex min-w-10 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-sm/6 font-medium tabular-nums',
)

const Root = ({ className, ...props }: ComponentPropsWithRef<'nav'>) => (
	<Nude.Root aria-label='Pagination' {...props} className={cn('flex items-center justify-between gap-3', className)} />
)

const List = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.List {...props} className={cn('flex items-center gap-1', className)} />
)

const Previous = ({ className, children = 'Previous', ...props }: ComponentPropsWithRef<'a'>) => (
	<Nude.Previous {...props} className={cn(control, className)}>
		<TouchTarget>
			<ChevronLeft className='size-4' />
			{children}
		</TouchTarget>
	</Nude.Previous>
)

const Next = ({ className, children = 'Next', ...props }: ComponentPropsWithRef<'a'>) => (
	<Nude.Next {...props} className={cn(control, className)}>
		<TouchTarget>
			{children}
			<ChevronRight className='size-4' />
		</TouchTarget>
	</Nude.Next>
)

const Page = ({ className, children, ...props }: ComponentPropsWithRef<'a'>) => (
	<Nude.Page {...props} className={cn(control, selectedWhenCurrent, className)}>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Page>
)

const Gap = ({ className, ...props }: ComponentPropsWithRef<'span'>) => (
	<Nude.Gap aria-hidden {...props} className={cn('px-2 opacity-60', className)}>
		&hellip;
	</Nude.Gap>
)

const Pagination = { Root, Previous, List, Page, Gap, Next }

export { Pagination }
