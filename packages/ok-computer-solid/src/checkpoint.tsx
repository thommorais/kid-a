import type { JSX } from '@solidjs/web'
export type CheckpointProps = { label: string; onRestore: () => void; disabled?: boolean; class?: string }
export const Checkpoint = (props: CheckpointProps): JSX.Element => (
	<div class={props.class} data-slot='ok-checkpoint'>
		<span>{props.label}</span>
		<button type='button' class='ok-action' disabled={props.disabled} onClick={() => props.onRestore()}>
			Restore
		</button>
	</div>
)
