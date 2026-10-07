import { EmptyState as Nude } from '@journ/nude/empty-state'
import { cn } from './lib/cn'
import { displayTitle, mutedText } from './lib/text-styles'
import { iconTile } from './lib/icon-tile'
import type { Styled } from '@journ/nude/styled'

const Root: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex flex-col items-center gap-3 px-6 py-10 text-center', className)} />
)

const Icon: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Icon aria-hidden {...props} className={iconTile({ size: 'lg', tone: 'outline', class: className })} />
)

const Title: Styled<'h3'> = ({ className, ...props }) => (
	<Nude.Title {...props} className={cn(displayTitle, className)} />
)

const Description: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn('max-w-xs', mutedText, className)} />
)

const Actions: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Actions {...props} className={cn('mt-2 flex items-center gap-2', className)} />
)

const EmptyState: {
	Root: typeof Root
	Icon: typeof Icon
	Title: typeof Title
	Description: typeof Description
	Actions: typeof Actions
} = { Root, Icon, Title, Description, Actions }

export { EmptyState }
