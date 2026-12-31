import { createPartContext } from './part-context.jsx'

type MessageRole = 'user' | 'assistant' | 'system'
type MessageContextValue = { state: { readonly role: MessageRole; readonly text: string | undefined } }

const { Provider, use: useMessage } = createPartContext<MessageContextValue>()

export { Provider, useMessage }
export type { MessageContextValue, MessageRole }
