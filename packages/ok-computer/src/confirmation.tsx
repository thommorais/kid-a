import { Approve, Deny, Question, Root, useConfirmation } from './confirmation-parts'

const Confirmation: {
	Root: typeof Root
	Question: typeof Question
	Approve: typeof Approve
	Deny: typeof Deny
} = { Root, Question, Approve, Deny }

export { Confirmation, useConfirmation }
export type { ApprovalResponse, ConfirmationContextValue, RootProps as ConfirmationProps } from './confirmation-parts'
