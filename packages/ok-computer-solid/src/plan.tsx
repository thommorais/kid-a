import type { JSX } from '@solidjs/web'
import { For, Show } from 'solid-js'
import { TraceList, TraceLine, TraceCollapsible, type DisclosureProps } from './trace.jsx'
export type PlanStep = { title: string; status: 'pending' | 'running' | 'done' | 'error'; description?: string }
export type PlanProps = DisclosureProps & { title: string; steps: readonly PlanStep[]; description?: JSX.Element }
export const Plan = (props: PlanProps): JSX.Element => {
	const count = () => props.steps.filter(step => step.status === 'done').length
	return (
		<TraceCollapsible
			{...props}
			icon='☷'
			autoOpen={count() < props.steps.length}
			description={count() + ' of ' + props.steps.length + ' done'}
		>
			<Show when={props.description}>
				<div class='ok-prose'>{props.description}</div>
			</Show>
			<TraceList>
				<For each={props.steps}>{step => <TraceLine {...step} />}</For>
			</TraceList>
		</TraceCollapsible>
	)
}
