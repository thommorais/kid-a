import { EmptyState as Nude } from '@journ/nude/empty-state'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { displayTitle, mutedText } from './lib/text-styles'
import { iconTile } from './lib/icon-tile'

const Root = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Root {...props} className={cn('flex flex-col items-center gap-3 px-6 py-10 text-center', className)} />
)

const Icon = ({ className, ...props }: ComponentPropsWithRef<'span'>) => (
	<Nude.Icon aria-hidden {...props} className={iconTile({ size: 'lg', tone: 'outline', class: className })} />
)

const Title = ({ className, ...props }: ComponentPropsWithRef<'h3'>) => (
	<Nude.Title {...props} className={cn(displayTitle, className)} />
)

const Description = ({ className, ...props }: ComponentPropsWithRef<'p'>) => (
	<Nude.Description {...props} className={cn('max-w-xs', mutedText, className)} />
)

const Actions = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Actions {...props} className={cn('mt-2 flex items-center gap-2', className)} />
)

const EmptyState = { Root, Icon, Title, Description, Actions }

export { EmptyState }
