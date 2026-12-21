import type { JSX } from '@solidjs/web'
import { omit, Show, type ParentProps } from 'solid-js'
import { safeUrl } from './lib/links.js'
import { createPartContext } from './lib/part-context.jsx'
import { createStatusParts } from './lib/status-disclosure.jsx'
import { Trace, type TraceStatus } from './trace.jsx'

type StackFrame = { text: string; url?: string; external?: boolean }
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

const isExternal = (frame: StackFrame) => frame.external ?? frame.text.includes('node_modules')
const { Provider, use: useStackTrace } = createPartContext<StackTraceContextValue>()

const Root = (props: StackTraceProps): JSX.Element => {
	const message = () => props.error.split('\n')[0] ?? ''
	const frames = () =>
		props.frames ??
		props.error
			.split('\n')
			.slice(1)
			.map((text): StackFrame => ({ text }))
	return (
		<Provider
			state={{
				get message() {
					return message()
				},
				get details() {
					return props.frames ? props.error : message()
				},
				get frames() {
					return frames()
				},
				get appFrames() {
					return frames().filter(frame => !isExternal(frame))
				},
				get frameworkFrames() {
					return frames().filter(isExternal)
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
		data-external={isExternal(props.frame) ? '' : undefined}
	>
		<Show when={props.frame.url && safeUrl(props.frame.url)} fallback={props.children ?? props.frame.text}>
			{href => <a href={href()}>{props.children ?? props.frame.text}</a>}
		</Show>
	</div>
)

const StackTrace = { Root, Provider, Details, Frame, ...createStatusParts(useStackTrace) }

export { StackTrace, useStackTrace }
export type { StackFrame, StackTraceContextValue, StackTraceProps }
