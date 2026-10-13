import { Breadcrumbs as Nude } from '@journ/nude/breadcrumbs'
import { ChevronRight } from 'lucide-react'
import { cn } from './lib/cn'
import { displayHeading } from './lib/text-styles'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<'nav'> = ({ className, ...props }) => (
	<Nude.Root aria-label='Breadcrumb' {...props} className={className} />
)

const List: Styled<'ol'> = ({ className, ...props }) => (
	<Nude.List {...props} className={cn('flex flex-wrap items-center gap-1.5 text-sm/6', className)} />
)

const Display: Styled<'ol'> = ({ className, ...props }) => (
	<Nude.List
		{...props}
		className={cn(
			displayHeading,
			'flex flex-wrap items-center gap-2.5 [&_[data-slot=breadcrumbs-page]]:font-semibold',
			className,
		)}
	/>
)

const Item: Styled<'li'> = ({ className, ...props }) => (
	<Nude.Item {...props} className={cn('inline-flex items-center gap-1.5', className)} />
)

const Link: Styled<'a'> = ({ className, ...props }) => (
	<Nude.Link
		{...props}
		className={cn(
			'rounded-sm opacity-60 outline-none transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journ-sky',
			className,
		)}
	/>
)

const Page: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Page aria-current='page' {...props} className={cn('font-medium', className)} />
)

const Separator: Styled<'li'> = ({ className, ...props }) => (
	<Nude.Separator role='presentation' aria-hidden {...props} className={cn('opacity-40 [&>svg]:size-4', className)}>
		<ChevronRight />
	</Nude.Separator>
)

const Slash: Styled<'li'> = ({ className, ...props }) => (
	<Nude.Separator role='presentation' aria-hidden {...props} className={cn('opacity-25', className)}>
		/
	</Nude.Separator>
)

const Breadcrumbs: {
	Root: typeof Root
	List: typeof List
	Display: typeof Display
	Item: typeof Item
	Link: typeof Link
	Page: typeof Page
	Separator: typeof Separator
	Slash: typeof Slash
} = { Root, List, Display, Item, Link, Page, Separator, Slash }

export { Breadcrumbs }
