import { Chat as Nude, useChat } from '@journ/ok-computer-solid/chat'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button } from './button.jsx'
import { cn } from './lib/cn.js'
import { labelledButton } from './lib/labelled-button.jsx'
import { surfaceFill } from './lib/theme.js'
import { Trace } from './trace.jsx'

const turns =
	'[&>[data-slot=chat-turns]]:flex [&>[data-slot=chat-turns]]:min-w-0 [&>[data-slot=chat-turns]]:flex-col [&>[data-slot=chat-turns]]:gap-6 [&>[data-slot=chat-turns]]:p-4'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...omit(props, 'class')} class={cn('flex h-full min-h-0 min-w-0 flex-col', props.class)} />
)
const Log = (props: ComponentProps<typeof Nude.Log>): JSX.Element => (
	<Nude.Log
		{...omit(props, 'class')}
		class={cn(
			'scrollbar-bloom min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-bloom-focus',
			turns,
			props.class,
		)}
	/>
)
/** Stands in for the reply until it has something to show. A quick reply arrives before it fades in. */
const Pending = (props: ComponentProps<typeof Nude.Pending>): JSX.Element => (
	<Nude.Pending
		{...omit(props, 'class', 'children')}
		class={cn(
			'motion-safe:animate-bloom-solid-reveal motion-safe:[animation-delay:300ms] motion-safe:[animation-fill-mode:backwards]',
			props.class,
		)}
	>
		<Trace.Line status='running'>
			<Trace.Mark />
			<Trace.Title>{props.children ?? 'Thinking…'}</Trace.Title>
		</Trace.Line>
	</Nude.Pending>
)
const Footer = (props: ComponentProps<typeof Nude.Footer>): JSX.Element => (
	<Nude.Footer
		{...omit(props, 'class')}
		class={cn('relative flex flex-col gap-2 p-4 pt-2 empty:hidden', props.class)}
	/>
)

const Chat = {
	Root,
	Provider: Nude.Provider,
	Log,
	Pending,
	Footer,
	Latest: labelledButton(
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
	),
}

export { Chat, useChat }
export type { ChatContextValue, ChatProps } from '@journ/ok-computer-solid/chat'
