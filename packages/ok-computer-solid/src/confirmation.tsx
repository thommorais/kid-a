import { Button, type ButtonProps } from '@journ/nude-solid/button'
import { composeEventHandlers } from '@journ/nude-solid/events'
import type { JSX } from '@solidjs/web'
import { createContext, createUniqueId, omit, useContext, type ParentProps } from 'solid-js'

type ApprovalResponse = { id: string; approved: boolean }
type ConfirmationContextValue = {
	state: { readonly approvalId: string | undefined; readonly disabled: boolean }
	actions: { respond: (approved: boolean) => void }
	meta: { readonly questionId: string }
}
type ConfirmationProps = JSX.HTMLAttributes<HTMLDivElement> & {
	approvalId?: string
	disabled?: boolean
	onRespond?: (response: ApprovalResponse) => void
}

const Context = createContext<ConfirmationContextValue>()
const useConfirmation = (): ConfirmationContextValue => useContext(Context)
const Provider = (props: ParentProps<ConfirmationContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

const Root = (props: ConfirmationProps): JSX.Element => {
	const questionId = createUniqueId()
	return (
		<Provider
			state={{
				get approvalId() {
					return props.approvalId
				},
				get disabled() {
					return !!props.disabled || !props.approvalId || !props.onRespond
				},
			}}
			actions={{
				respond: approved => {
					if (props.approvalId) props.onRespond?.({ id: props.approvalId, approved })
				},
			}}
			meta={{ questionId }}
		>
			<div
				{...omit(props, 'approvalId', 'disabled', 'onRespond')}
				role='group'
				aria-labelledby={questionId}
				data-slot='confirmation'
			/>
		</Provider>
	)
}

const Question = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
	const context = useConfirmation()
	return <span {...props} id={context.meta.questionId} data-slot='confirmation-question' />
}

const answer = (approved: boolean, slot: string) => {
	const Answer = (props: Omit<ButtonProps, 'type'>): JSX.Element => {
		const context = useConfirmation()
		return (
			<Button
				{...omit(props, 'onClick')}
				data-slot={slot}
				disabled={context.state.disabled || props.disabled}
				onClick={event => composeEventHandlers(props.onClick, () => context.actions.respond(approved))(event)}
			/>
		)
	}
	return Answer
}

const Confirmation = {
	Root,
	Provider,
	Question,
	Approve: answer(true, 'confirmation-approve'),
	Deny: answer(false, 'confirmation-deny'),
}

export { Confirmation, useConfirmation }
export type { ApprovalResponse, ConfirmationContextValue, ConfirmationProps }
