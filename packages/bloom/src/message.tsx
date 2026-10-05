import { Message as Nude } from '@journ/nude/message'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'
import { accentText, dim } from './lib/theme'

type RootProps = ComponentPropsWithRef<'div'> & { from?: 'agent' | 'user' }

const Root = ({ from = 'agent', className, ...props }: RootProps) => (
	<Nude.Root
		from={from}
		{...props}
		className={cn('group flex items-start gap-3 data-[from=user]:justify-end', className)}
	/>
)

const Bubble = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<Nude.Bubble
		{...props}
		className={cn(
			dim,
			'rounded-3xl px-4 py-2.5 text-sm/6 group-data-[from=user]:border group-data-[from=user]:border-current/15 group-data-[from=user]:bg-transparent',
			className,
		)}
	/>
)

const Highlight = ({ className, ...props }: ComponentPropsWithRef<'span'>) => (
	<Nude.Highlight {...props} className={cn(dim, accentText, 'px-1 font-mono text-xs', className)} />
)

const Message = { Root, Bubble, Highlight }

export { Message }
