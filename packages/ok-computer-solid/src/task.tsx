import type { JSX } from '@solidjs/web'
import { TraceList, TraceCollapsible, type DisclosureProps, type TraceStatus } from './trace.jsx'
export type TaskProps = DisclosureProps & { title: string; status: TraceStatus; children: JSX.Element }
export const Task = (props: TaskProps): JSX.Element => (
	<TraceCollapsible {...props} autoOpen={props.status === 'running'}>
		<TraceList>{props.children}</TraceList>
	</TraceCollapsible>
)
