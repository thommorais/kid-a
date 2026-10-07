import { Message as Nude } from '@journ/nude/message'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { accentText, dim } from './lib/theme'
import type { Styled } from '@journ/nude/styled'

type RootProps = ComponentPropsWithRef<'div'> & { from?: 'agent' | 'user' }

const Root = ({ from = 'agent', className, ...props }: RootProps): JSX.Element => (
	<Nude.Root
		from={from}
		{...props}
		className={cn('group flex items-start gap-3 data-[from=user]:justify-end', className)}
	/>
)

const Bubble: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Bubble
		{...props}
		className={cn(
			dim,
			'rounded-3xl p-4 text-sm/6 group-data-[from=user]:rounded-full group-data-[from=user]:bg-journ-sky group-data-[from=user]:px-4 group-data-[from=user]:py-2 group-data-[from=user]:text-journ-ink',
			className,
		)}
	/>
)

const Highlight: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Highlight {...props} className={cn(dim, accentText, 'rounded-md px-1 font-mono text-xs', className)} />
)

const Message: {
	Root: typeof Root
	Bubble: typeof Bubble
	Highlight: typeof Highlight
} = { Root, Bubble, Highlight }

export { Message }
