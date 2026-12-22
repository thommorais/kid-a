import { Action, Actions, Content, Copy, Root } from './message-parts'

const Message: {
	Root: typeof Root
	Content: typeof Content
	Actions: typeof Actions
	Copy: typeof Copy
	Action: typeof Action
} = { Root, Content, Actions, Copy, Action }

export { Message }
export { useMessage } from '@journ/ok-computer/message'
export type { MessageContextValue, MessageProps, MessageRole } from '@journ/ok-computer/message'
