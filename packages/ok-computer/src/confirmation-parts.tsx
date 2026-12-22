'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Button } from '@journ/nude/button'
import type { Styled } from '@journ/nude/styled'
import { useId, type ComponentPropsWithRef, type JSX } from 'react'

type ApprovalResponse = { id: string; approved: boolean }
type ConfirmationContextValue = {
	state: { approvalId: string | undefined; disabled: boolean }
	actions: { respond: (approved: boolean) => void }
	meta: { questionId: string }
}
type RootProps = ComponentPropsWithRef<'div'> & {
	approvalId?: string
	disabled?: boolean
	onRespond?: (response: ApprovalResponse) => void
}
type AnswerProps = Omit<ComponentPropsWithRef<'button'>, 'type'>

const [ConfirmationContext, useConfirmationContext] =
	createRequiredContext<ConfirmationContextValue>('Confirmation.Root')
const useConfirmation: () => ConfirmationContextValue = useConfirmationContext

const Root = ({ approvalId, disabled = false, onRespond, ...props }: RootProps): JSX.Element => {
	const questionId = useId()
	return (
		<ConfirmationContext
			value={{
				state: { approvalId, disabled: disabled || !approvalId || !onRespond },
				actions: {
					respond: approved => {
						if (approvalId) onRespond?.({ id: approvalId, approved })
					},
				},
				meta: { questionId },
			}}
		>
			<div role='group' aria-labelledby={questionId} data-slot='confirmation' {...props} />
		</ConfirmationContext>
	)
}

const Question: Styled<'span'> = props => {
	const { meta } = useConfirmation()
	return <span data-slot='confirmation-question' {...props} id={meta.questionId} />
}

const answer = (approved: boolean, slot: string) => {
	const Answer = ({ disabled, onClick, ...props }: AnswerProps): JSX.Element => {
		const { state, actions } = useConfirmation()
		return (
			<Button
				data-slot={slot}
				{...props}
				disabled={state.disabled || disabled}
				onClick={event => {
					onClick?.(event)
					if (!event.defaultPrevented) actions.respond(approved)
				}}
			/>
		)
	}
	return Answer
}

const Approve: (props: AnswerProps) => JSX.Element = answer(true, 'confirmation-approve')
const Deny: (props: AnswerProps) => JSX.Element = answer(false, 'confirmation-deny')

export { Approve, Deny, Question, Root, useConfirmation }
export type { AnswerProps, ApprovalResponse, ConfirmationContextValue, RootProps }
