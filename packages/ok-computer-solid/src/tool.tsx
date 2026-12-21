import type { JSX } from '@solidjs/web'
import { Show } from 'solid-js'
import { CodeBlock } from './code-block.jsx'
import { Confirmation, type ApprovalResponse } from './confirmation.jsx'
import { TraceCollapsible, TraceLine, type DisclosureProps } from './trace.jsx'

export type ToolState =
	| 'input-streaming'
	| 'input-available'
	| 'approval-requested'
	| 'approval-responded'
	| 'output-available'
	| 'output-error'
	| 'output-denied'
export type ToolProps = DisclosureProps & {
	name: string
	state: ToolState
	streaming?: boolean
	input?: unknown
	output?: unknown
	errorText?: string
	approval?: { id: string; approved?: boolean }
	onRespond?: (response: ApprovalResponse) => void
	children?: JSX.Element
}
const format = (value: unknown) => {
	if (typeof value === 'string') return value
	try {
		return JSON.stringify(value, null, 2) ?? String(value)
	} catch {
		return 'Unable to display value'
	}
}
export const Tool = (props: ToolProps): JSX.Element => {
	const status = () => {
		switch (props.state) {
			case 'output-available':
				return 'done'
			case 'output-error':
				return 'error'
			case 'output-denied':
				return 'denied'
			case 'approval-responded':
				return props.approval?.approved ? 'running' : 'denied'
			default:
				return props.streaming === false ? 'error' : 'running'
		}
	}
	const title = () =>
		({ running: 'Running ', error: 'Failed to run ', denied: 'Denied ', done: 'Ran ' })[status()] + props.name
	const input = () => (
		<Show when={props.input !== undefined}>
			<CodeBlock language='Input' code={format(props.input)} />
		</Show>
	)
	return (
		<Show
			when={props.state !== 'approval-requested'}
			fallback={
				<Confirmation
					question={'Allow ' + props.name + '?'}
					id={props.approval?.id ?? ''}
					disabled={!props.approval?.id || !props.onRespond}
					onRespond={response => props.onRespond?.(response)}
				>
					{input()}
				</Confirmation>
			}
		>
			<Show
				when={props.input !== undefined || props.output !== undefined || !!props.errorText || !!props.children}
				fallback={<TraceLine title={title()} status={status()} />}
			>
				<TraceCollapsible {...props} title={title()} status={status()}>
					{input()}
					<Show when={props.output !== undefined}>
						<CodeBlock language='Output' code={format(props.output)} />
					</Show>
					<Show when={props.errorText}>
						<CodeBlock language='Error' code={props.errorText ?? ''} />
					</Show>
					{props.children}
				</TraceCollapsible>
			</Show>
		</Show>
	)
}
