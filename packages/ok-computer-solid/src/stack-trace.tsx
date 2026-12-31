import { isExternalFrame, parseStack, safeUrl, type StackFrame, type TraceStatus } from '@journ/ok-computer-core/rules'
import type { JSX } from '@solidjs/web'
import { omit, Show, type ParentProps } from 'solid-js'
import { createPartContext } from './lib/part-context.jsx'
import { statusTrigger, statusContent } from './lib/status-disclosure.jsx'
import { Trace } from './trace.jsx'

type StackTraceContextValue = {
	state: {
		readonly message: string
		readonly details: string
		readonly frames: readonly StackFrame[]
		readonly appFrames: readonly StackFrame[]
		readonly frameworkFrames: readonly StackFrame[]
		readonly status: TraceStatus
	}
}
type StackTraceProps = ParentProps<{
	error: string
	/** Parsed frames. Without them, every line after the first counts as a frame. */
	frames?: readonly StackFrame[]
	open?: boolean
	defaultOpen?: boolean
	onOpenChange?: (open: boolean) => void
}>

const { Provider, use: useStackTrace } = createPartContext<StackTraceContextValue>()

const Root = (props: StackTraceProps): JSX.Element => {
	const stack = () => parseStack(props.error, props.frames)
	return (
		<Provider
			state={{
				get message() {
					return stack().message
				},
				get details() {
					return stack().details
				},
				get frames() {
					return stack().frames
				},
				get appFrames() {
					return stack().appFrames
				},
				get frameworkFrames() {
					return stack().frameworkFrames
				},
				status: 'error',
			}}
		>
			<Trace.Disclosure open={props.open} defaultOpen={props.defaultOpen} onOpenChange={props.onOpenChange}>
				{props.children}
			</Trace.Disclosure>
		</Provider>
	)
}

const Details = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => {
	const context = useStackTrace()
	return (
		<div {...omit(props, 'children')} data-slot='stack-trace-details'>
			{props.children ?? context.state.details}
		</div>
	)
}

const Frame = (props: JSX.HTMLAttributes<HTMLDivElement> & { frame: StackFrame }): JSX.Element => (
	<div
		{...omit(props, 'frame', 'children')}
		data-slot='stack-trace-frame'
		data-external={isExternalFrame(props.frame) ? '' : undefined}
	>
		<Show when={props.frame.url && safeUrl(props.frame.url)} fallback={props.children ?? props.frame.text}>
			{href => <a href={href()}>{props.children ?? props.frame.text}</a>}
		</Show>
	</div>
)

const Trigger = statusTrigger(useStackTrace)
const Content = statusContent(useStackTrace)
const StackTrace = { Root, Provider, Details, Frame, Trigger, Content }

export { StackTrace, useStackTrace }
export type { StackFrame, StackTraceContextValue, StackTraceProps }
