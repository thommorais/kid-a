import { StackTrace as Nude, useStackTrace } from '@journ/ok-computer-solid/stack-trace'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { lineTrigger } from './lib/line-parts.jsx'
import { styledContent } from './lib/trace-parts.jsx'

const Details = (props: ComponentProps<typeof Nude.Details>): JSX.Element => (
	<Nude.Details
		{...omit(props, 'class')}
		class={cn('font-mono text-xs/5 whitespace-pre-wrap opacity-60', props.class)}
	/>
)
const Frame = (props: ComponentProps<typeof Nude.Frame>): JSX.Element => (
	<Nude.Frame
		{...omit(props, 'class')}
		class={cn(
			'truncate font-mono text-xs/5 data-external:opacity-60 [&_a]:underline-offset-2 [&_a]:hover:underline',
			props.class,
		)}
	/>
)

const StackTrace = {
	Root: Nude.Root,
	Provider: Nude.Provider,
	Trigger: lineTrigger(Nude.Trigger, () => {
		const context = useStackTrace()
		return { status: () => context.state.status, title: () => context.state.message, code: true }
	}),
	Content: styledContent(Nude.Content),
	Details,
	Frame,
}

export { StackTrace, useStackTrace }
export type { StackFrame, StackTraceContextValue, StackTraceProps } from '@journ/ok-computer-solid/stack-trace'
