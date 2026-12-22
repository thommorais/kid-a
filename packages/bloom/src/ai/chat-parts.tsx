'use client'

import type { Styled } from '@journ/nude/styled'
import * as Nude from '@journ/ok-computer/chat-parts'
import { button } from '../button'
import { cn } from '../lib/cn'
import { surfaceFill } from '../lib/theme'
import { labelledButton } from './lib/labelled-button'
import * as Trace from './trace-parts'

const turns =
	'[&>[data-slot=chat-turns]]:flex [&>[data-slot=chat-turns]]:min-w-0 [&>[data-slot=chat-turns]]:flex-col [&>[data-slot=chat-turns]]:gap-6 [&>[data-slot=chat-turns]]:p-4'

const Root: typeof Nude.Root = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex h-full min-h-0 min-w-0 flex-col', className)} />
)

const Log: typeof Nude.Log = ({ className, ...props }) => (
	<Nude.Log
		{...props}
		className={cn(
			'scrollbar-bloom min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bloom-sky',
			turns,
			className,
		)}
	/>
)

/** Stands in for the reply until it has something to show. A quick reply arrives before it fades in. */
const Pending: Styled<'div'> = ({ className, children, ...props }) => (
	<Nude.Pending
		{...props}
		className={cn('motion-safe:transition-opacity motion-safe:delay-300 motion-safe:starting:opacity-0', className)}
	>
		<Trace.Line status='running'>
			<Trace.Mark />
			<Trace.Title>{children ?? 'Thinking…'}</Trace.Title>
		</Trace.Line>
	</Nude.Pending>
)

const Footer: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Footer {...props} className={cn('relative flex flex-col gap-2 p-4 pt-2 empty:hidden', className)} />
)

const Latest: typeof Nude.Latest = labelledButton(
	Nude.Latest,
	button({
		tone: 'outline',
		class: cn(
			'absolute -top-10 left-1/2 -translate-x-1/2 only:static only:translate-x-0 only:self-center',
			surfaceFill,
		),
	}),
	'↓ Latest',
	'Jump to the latest message',
)

export { Footer, Latest, Log, Pending, Root }
