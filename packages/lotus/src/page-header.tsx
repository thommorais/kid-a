import { PageHeader as Nude } from '@journ/nude/page-header'
import { cn } from './lib/cn'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<'header'> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex items-center gap-3', className)} />
)

const Title: Styled<'h1'> = ({ className, ...props }) => (
	<Nude.Title
		{...props}
		className={cn('flex-1 font-journ-display text-4xl/[0.95] font-semibold uppercase', className)}
	/>
)

const Actions: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Actions {...props} className={cn('ml-auto flex items-center gap-2', className)} />
)

const PageHeader: {
	Root: typeof Root
	Title: typeof Title
	Actions: typeof Actions
} = { Root, Title, Actions }

export { PageHeader }
