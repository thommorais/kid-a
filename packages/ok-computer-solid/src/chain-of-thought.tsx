import type { JSX } from '@solidjs/web'
import { TraceList, TraceCollapsible, type DisclosureProps, type TraceStatus } from './trace.jsx'
export type ChainOfThoughtProps = DisclosureProps & { summary: string; status?: TraceStatus; children: JSX.Element }
export const ChainOfThought = (props: ChainOfThoughtProps): JSX.Element => (
	<TraceCollapsible {...props} title={props.summary} autoOpen={props.status === 'running'}>
		<TraceList>{props.children}</TraceList>
	</TraceCollapsible>
)
