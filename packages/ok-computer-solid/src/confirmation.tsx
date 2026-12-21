import type { JSX } from '@solidjs/web'
import { createUniqueId } from 'solid-js'
export type ApprovalResponse = { id: string; approved: boolean }
export type ConfirmationProps = {
	id: string
	question: string
	disabled?: boolean
	onRespond: (response: ApprovalResponse) => void
	class?: string
	children?: JSX.Element
}
export const Confirmation = (props: ConfirmationProps): JSX.Element => {
	const label = createUniqueId()
	return (
		<div data-slot='ok-confirmation' class={props.class} role='group' aria-labelledby={label}>
			<strong id={label}>{props.question}</strong>
			{props.children}
			<div class='ok-actions'>
				<button
					type='button'
					class='ok-action'
					disabled={props.disabled}
					onClick={() => props.onRespond({ id: props.id, approved: false })}
				>
					Deny
				</button>
				<button
					type='button'
					class='ok-action ok-primary'
					disabled={props.disabled}
					onClick={() => props.onRespond({ id: props.id, approved: true })}
				>
					Approve
				</button>
			</div>
		</div>
	)
}
