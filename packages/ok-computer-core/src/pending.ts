import type { ChatStatus, UIMessage } from 'ai'

const hasContent = (part: UIMessage['parts'][number]) =>
	part.type === 'text' || part.type === 'reasoning' ? part.text.length > 0 : part.type !== 'step-start'

/** The current step starts after the last `step-start`, so earlier steps do not count as an answer. */
const showsReply = (message: UIMessage | undefined) => {
	if (message?.role !== 'assistant') return false
	const step = message.parts.map(part => part.type).lastIndexOf('step-start')
	return message.parts.slice(step + 1).some(hasContent)
}

/** True while a reply is on its way and its current step has nothing to show yet. */
export const isReplyPending = (chat: { status: ChatStatus; messages: readonly UIMessage[] }): boolean =>
	chat.status === 'submitted' || (chat.status === 'streaming' && !showsReply(chat.messages.at(-1)))
