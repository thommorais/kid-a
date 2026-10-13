import { Message as Nude } from '@journ/nude/message'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { interactive } from './lib/interactive'
import { accentText, dim } from './lib/theme'
import { TouchTarget } from './touch-target'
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
			'rounded-3xl px-4 py-3 text-sm/6 group-data-[from=agent]:rounded-bl-md group-data-[from=user]:rounded-br-md group-data-[from=user]:bg-journ-sky group-data-[from=user]:text-journ-ink',
			className,
		)}
	/>
)

const Highlight: Styled<'span'> = ({ className, ...props }) => (
	<Nude.Highlight {...props} className={cn(dim, accentText, 'rounded-md px-1 font-mono text-xs', className)} />
)

const Sources: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Sources {...props} className={cn('mt-2.5 flex flex-col gap-2', className)} />
)

const Suggestions: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Suggestions {...props} className={cn('flex flex-col items-start gap-2', className)} />
)

const Suggestion: Styled<'button'> = ({ className, children, ...props }) => (
	<Nude.Suggestion
		{...props}
		className={cn(
			interactive,
			'rounded-full border border-current/10 px-3.5 py-2 text-left text-sm/5 opacity-75',
			className,
		)}
	>
		<TouchTarget>{children}</TouchTarget>
	</Nude.Suggestion>
)

const Message: {
	Root: typeof Root
	Bubble: typeof Bubble
	Highlight: typeof Highlight
	Sources: typeof Sources
	Suggestions: typeof Suggestions
	Suggestion: typeof Suggestion
} = { Root, Bubble, Highlight, Sources, Suggestions, Suggestion }

export { Message }
