import { Footer, Latest, Log, Pending, Root, useChat } from './chat-parts'

const Chat: {
	Root: typeof Root
	Log: typeof Log
	Pending: typeof Pending
	Footer: typeof Footer
	Latest: typeof Latest
} = { Root, Log, Pending, Footer, Latest }

export { Chat, useChat }
export type { ChatContextValue, RootProps as ChatProps } from './chat-parts'
