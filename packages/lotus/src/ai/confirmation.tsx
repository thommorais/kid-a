import { Actions, Approve, Deny, Question, Root } from './confirmation-parts'

const Confirmation: {
	Root: typeof Root
	Question: typeof Question
	Actions: typeof Actions
	Approve: typeof Approve
	Deny: typeof Deny
} = { Root, Question, Actions, Approve, Deny }

export { Confirmation }
export { useConfirmation } from '@journ/ok-computer/confirmation'
export type { ApprovalResponse, ConfirmationContextValue, ConfirmationProps } from '@journ/ok-computer/confirmation'
