import { Footer, Latest, Log, Pending, Root } from './chat-parts'

const Chat: {
	Root: typeof Root
	Log: typeof Log
	Pending: typeof Pending
	Footer: typeof Footer
	Latest: typeof Latest
} = { Root, Log, Pending, Footer, Latest }

export { Chat }
export { useChat } from '@journ/ok-computer/chat'
export type { ChatContextValue, ChatProps } from '@journ/ok-computer/chat'
