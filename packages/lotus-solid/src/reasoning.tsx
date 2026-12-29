import { Reasoning as Nude, useReasoning } from '@journ/ok-computer-solid/reasoning'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { cn } from './lib/cn.js'
import { Trace } from './trace.jsx'

const Label = (): JSX.Element => {
	const context = useReasoning()
	return (
		<Trace.Line status={context.state.streaming ? 'running' : 'done'}>
			<Trace.Mark />
			<Trace.Title>{context.state.streaming ? 'Thinking' : 'Thought'}</Trace.Title>
			<Show when={context.state.duration !== undefined}>
				<Trace.Description>{`${context.state.duration}s`}</Trace.Description>
			</Show>
		</Trace.Line>
	)
}
const Trigger = (props: ComponentProps<typeof Nude.Trigger>): JSX.Element => {
	const context = useReasoning()
	return (
		<Trace.Trigger {...omit(props, 'children')} data-streaming={context.state.streaming ? '' : undefined}>
			<Show when={props.children} fallback={<Label />}>
				{props.children}
			</Show>
		</Trace.Trigger>
	)
}
const Content = (props: ComponentProps<typeof Nude.Content>): JSX.Element => {
	const context = useReasoning()
	return (
		<Trace.Content
			{...omit(props, 'class')}
			data-streaming={context.state.streaming ? '' : undefined}
			class={cn('text-sm/6 whitespace-pre-wrap opacity-70', props.class)}
		/>
	)
}

const Reasoning = { Root: Nude.Root, Provider: Nude.Provider, Frame: Nude.Frame, Label, Trigger, Content }

export { Reasoning, useReasoning }
export type { ReasoningContextValue, ReasoningProps } from '@journ/ok-computer-solid/reasoning'
