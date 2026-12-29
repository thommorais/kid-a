import { Action, Actions, Content, Copy, Root, markdownCode, useMessage } from './message-parts'

const Message: {
	Root: typeof Root
	Content: typeof Content
	Actions: typeof Actions
	Copy: typeof Copy
	Action: typeof Action
} = { Root, Content, Actions, Copy, Action }

export { Message, markdownCode, useMessage }
export type { CodeParts, MessageContextValue, MessageRole, RootProps as MessageProps } from './message-parts'
