import { act, renderHook, waitFor } from '@testing-library/react'
import {
	lastAssistantMessageIsCompleteWithApprovalResponses,
	type ChatTransport,
	type UIMessage,
	type UIMessageChunk,
} from 'ai'
import { describe, expect, it, vi } from 'vitest'
import { createChat, useAiChat, type UseAiChatOptions } from './ai-sdk'

const mount = (options: UseAiChatOptions<UIMessage>) => renderHook(() => useAiChat(options))

const text = (message: UIMessage | undefined) =>
	message?.parts.flatMap(part => (part.type === 'text' ? [part.text] : [])).join('')

const openStream = () => {
	let stream: ReadableStreamDefaultController<UIMessageChunk> | undefined
	let signal: AbortSignal | undefined
	const transport: ChatTransport<UIMessage> = {
		async sendMessages(options) {
			signal = options.abortSignal
			return new ReadableStream<UIMessageChunk>({
				start: controller => {
					stream = controller
				},
			})
		},
		async reconnectToStream() {
			return null
		},
	}
	return { transport, stream: () => stream!, signal: () => signal }
}

describe('useAiChat', () => {
	it('streams a scripted reply into messages', async () => {
		const script = createChat().user('Hi').assistant('Hello there')
		const { result } = mount({ transport: script.transport({ delayMs: 0 }) })
		expect(result.current.messages).toEqual([])
		expect(result.current.pending).toBe(false)
		await act(() => result.current.sendMessage({ text: 'Hi' }))
		expect(result.current.messages.map(message => message.role)).toEqual(['user', 'assistant'])
		expect(text(result.current.messages[1])).toBe('Hello there')
		expect(result.current.status).toBe('ready')
	})

	it('is pending from the send until the reply has something to show', async () => {
		const { transport, stream } = openStream()
		const { result } = mount({ transport })
		act(() => void result.current.sendMessage({ text: 'Hi' }))
		await waitFor(() => expect(stream()).toBeDefined())
		expect(result.current.pending).toBe(true)

		act(() => {
			stream().enqueue({ type: 'start', messageId: 'reply' })
			stream().enqueue({ type: 'text-start', id: 'text' })
		})
		await waitFor(() => expect(result.current.status).toBe('streaming'))
		expect(result.current.pending).toBe(true)

		act(() => stream().enqueue({ type: 'text-delta', id: 'text', delta: 'Hello' }))
		await waitFor(() => expect(text(result.current.messages[1])).toBe('Hello'))
		expect(result.current.pending).toBe(false)

		act(() => stream().close())
		await waitFor(() => expect(result.current.status).toBe('ready'))
	})

	it('runs an approval round trip with sendAutomaticallyWhen', async () => {
		const script = createChat()
			.user('Delete it')
			.assistant(({ writer }) => {
				writer.tool('remove', { input: { id: 7 }, needsApproval: true, output: { removed: true } })
			})
			.assistant(({ writer, toolCall }) => {
				writer.text(toolCall?.approved ? 'Removed.' : 'Kept it.')
			})
		const { result } = mount({
			transport: script.transport({ delayMs: 0 }),
			sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
		})
		await act(() => result.current.sendMessage({ text: 'Delete it' }))
		await act(async () => result.current.addToolApprovalResponse({ id: 'approval-1', approved: true }))
		await waitFor(() => expect(text(result.current.messages[1])).toBe('Removed.'))
		expect(result.current.messages).toHaveLength(2)
	})

	it('reports a streamed error and clears it', async () => {
		const script = createChat().user('Hi').error('Rate limited.')
		const onError = vi.fn()
		const { result } = mount({ transport: script.transport({ delayMs: 0 }), onError })
		await act(() => result.current.sendMessage({ text: 'Hi' }))
		expect(result.current.error?.message).toBe('Rate limited.')
		expect(onError).toHaveBeenCalledOnce()
		act(() => result.current.clearError())
		expect(result.current.status).toBe('ready')
	})

	it('stops the stream on unmount', async () => {
		const { transport, signal } = openStream()
		const { result, unmount } = mount({ transport })
		act(() => void result.current.sendMessage({ text: 'Hi' }))
		await waitFor(() => expect(signal()).toBeDefined())
		unmount()
		await waitFor(() => expect(signal()?.aborted).toBe(true))
	})
})
