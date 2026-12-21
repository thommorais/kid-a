import type { JSX } from '@solidjs/web'
import { Show } from 'solid-js'
import { TraceList, TraceCollapsible, type DisclosureProps } from './trace.jsx'
export type SubagentProps = DisclosureProps & {
	name: string
	status: 'running' | 'done' | 'error'
	task?: string
	result?: JSX.Element
	children?: JSX.Element
}
export const Subagent = (props: SubagentProps): JSX.Element => (
	<TraceCollapsible
		{...props}
		title={{ running: 'Running ', done: 'Ran ', error: 'Failed to run ' }[props.status] + props.name}
		autoOpen={props.status === 'running'}
	>
		<Show when={props.task}>
			<div class='ok-prose'>{props.task}</div>
		</Show>
		<TraceList>{props.children}</TraceList>
		<Show when={props.result}>
			<div class='ok-prose'>{props.result}</div>
		</Show>
	</TraceCollapsible>
)
