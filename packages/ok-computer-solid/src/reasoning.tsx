import type { ComponentProps, JSX } from '@solidjs/web'
import { createContext, useContext, type ParentProps } from 'solid-js'
import { Trace } from './trace.jsx'

type ReasoningContextValue = {
	state: { readonly streaming: boolean; readonly duration: number | undefined }
}

const Context = createContext<ReasoningContextValue>()
const useReasoning = (): ReasoningContextValue => useContext(Context)
const Provider = (props: ParentProps<ReasoningContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

type ReasoningProps = ParentProps<{
	streaming?: boolean
	/** Seconds the model spent thinking. */
	duration?: number
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
}>

const Root = (props: ReasoningProps): JSX.Element => (
	<Provider
		state={{
			get streaming() {
				return props.streaming ?? false
			},
			get duration() {
				return props.duration
			},
		}}
	>
		<Trace.Disclosure
			open={props.open}
			defaultOpen={props.defaultOpen}
			onOpenChange={props.onOpenChange}
			autoOpen={props.streaming}
		>
			{props.children}
		</Trace.Disclosure>
	</Provider>
)

const Trigger = (props: ComponentProps<typeof Trace.Trigger>): JSX.Element => {
	const context = useReasoning()
	return <Trace.Trigger {...props} data-streaming={context.state.streaming ? '' : undefined} />
}

const Content = (props: ComponentProps<typeof Trace.Content>): JSX.Element => {
	const context = useReasoning()
	return <Trace.Content {...props} data-streaming={context.state.streaming ? '' : undefined} />
}

const Reasoning = { Root, Provider, Frame: Trace.Frame, Trigger, Content }

export { Reasoning, useReasoning }
export type { ReasoningContextValue, ReasoningProps }
