'use client'

import { useChat, type UseChatHelpers, type UseChatOptions } from '@ai-sdk/react'
import { isReplyPending } from '@journ/ok-computer-core'
import type { UIMessage } from 'ai'

type UseAiChatOptions<M extends UIMessage = UIMessage> = UseChatOptions<M>

type AiChat<M extends UIMessage = UIMessage> = Pick<
	UseChatHelpers<M>,
	| 'id'
	| 'messages'
	| 'status'
	| 'error'
	| 'setMessages'
	| 'sendMessage'
	| 'regenerate'
	| 'stop'
	| 'resumeStream'
	| 'clearError'
	| 'addToolOutput'
	| 'addToolApprovalResponse'
> & {
	/** True while a reply is on its way and its current step has nothing to show yet. */
	readonly pending: boolean
}

/** The AI SDK `useChat` with the shape of the Solid `createAiChat`. Takes the same options as `useChat`. */
const useAiChat = <M extends UIMessage = UIMessage>(options?: UseAiChatOptions<M>): AiChat<M> => {
	const chat = useChat<M>(options)
	return {
		id: chat.id,
		messages: chat.messages,
		status: chat.status,
		pending: isReplyPending(chat),
		error: chat.error,
		setMessages: chat.setMessages,
		sendMessage: chat.sendMessage,
		regenerate: chat.regenerate,
		stop: chat.stop,
		resumeStream: chat.resumeStream,
		clearError: chat.clearError,
		addToolOutput: chat.addToolOutput,
		addToolApprovalResponse: chat.addToolApprovalResponse,
	}
}

export { useAiChat }
export type { AiChat, UseAiChatOptions }
