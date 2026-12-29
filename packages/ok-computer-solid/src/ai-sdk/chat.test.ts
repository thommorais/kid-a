import {
	lastAssistantMessageIsCompleteWithApprovalResponses,
	type ChatTransport,
	type UIMessage,
	type UIMessageChunk,
} from 'ai'
import { createRoot, flush, getOwner } from 'solid-js'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { createAiChat, createChat, type AiChat } from './index.js'

const mount = <M extends UIMessage>(create: () => AiChat<M>) => {
	let dispose = () => {}
	const chat = createRoot(done => {
		dispose = done
		return create()
	})
	flush()
	onTestFinished(() => dispose())
	return { chat, dispose }
}

const settle = async (chat: AiChat) =>
	vi.waitFor(() => {
		flush()
		expect(chat.status === 'ready' || chat.status === 'error').toBe(true)
	})

const text = (message: UIMessage | undefined) =>
	message?.parts.flatMap(part => (part.type === 'text' ? [part.text] : [])).join('')

describe('createAiChat', () => {
	it('streams a scripted reply into reactive messages', async () => {
		const script = createChat().user('Hi').assistant('Hello there')
		const { chat } = mount(() => createAiChat({ transport: script.transport({ delayMs: 0 }) }))
		expect(chat.messages).toEqual([])
		expect(chat.status).toBe('ready')
		await chat.sendMessage({ text: 'Hi' })
		flush()
		expect(chat.messages.map(message => message.role)).toEqual(['user', 'assistant'])
		expect(text(chat.messages[1])).toBe('Hello there')
		expect(chat.status).toBe('ready')
		expect(chat.error).toBeUndefined()
	})

	it('starts from the given messages and id', () => {
		const script = createChat().user('Hi').assistant('Hello')
		const { chat } = mount(() => createAiChat({ id: 'support', messages: script.get() }))
		expect(chat.id).toBe('support')
		expect(chat.messages.map(message => message.id)).toEqual(['msg-1', 'msg-2'])
	})

	it('keeps each message object while later turns stream', async () => {
		const script = createChat().user('One').assistant('A').user('Two').assistant('B')
		const { chat } = mount(() => createAiChat({ messages: script.get(2), transport: script.transport({ delayMs: 0 }) }))
		const [first, second] = chat.messages
		await chat.sendMessage(script.next(chat.messages)!)
		flush()
		expect(chat.messages).toHaveLength(4)
		expect(chat.messages[0]).toBe(first)
		expect(chat.messages[1]).toBe(second)
		expect(text(chat.messages[3])).toBe('B')
	})

	it('does not share objects with the messages it was given', () => {
		const messages = createChat().user('Hi').get()
		const { chat } = mount(() => createAiChat({ messages }))
		messages[0]!.parts.length = 0
		expect(chat.messages[0]?.parts).toHaveLength(1)
	})

	it('replaces messages from a value or an updater', () => {
		const script = createChat().user('One').assistant('A').user('Two')
		const { chat } = mount(() => createAiChat({ messages: script.get() }))
		chat.setMessages(messages => messages.slice(0, 1))
		flush()
		expect(chat.messages.map(message => message.id)).toEqual(['msg-1'])
		chat.setMessages([])
		flush()
		expect(chat.messages).toEqual([])
	})

	it('reports a streamed error', async () => {
		const script = createChat().user('Hi').error('Rate limited.')
		const onError = vi.fn()
		const { chat } = mount(() => createAiChat({ transport: script.transport({ delayMs: 0 }), onError }))
		await chat.sendMessage({ text: 'Hi' })
		flush()
		expect(chat.status).toBe('error')
		expect(chat.error?.message).toBe('Rate limited.')
		expect(onError).toHaveBeenCalledOnce()
		chat.clearError()
		flush()
		expect(chat.status).toBe('ready')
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
		const { chat } = mount(() =>
			createAiChat({
				transport: script.transport({ delayMs: 0 }),
				sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
			}),
		)
		await chat.sendMessage({ text: 'Delete it' })
		flush()
		const tool = chat.messages[1]?.parts.find(part => part.type === 'tool-remove')
		expect(tool).toMatchObject({ state: 'approval-requested', approval: { id: 'approval-1' } })
		void chat.addToolApprovalResponse({ id: 'approval-1', approved: true })
		await vi.waitFor(() => {
			flush()
			expect(text(chat.messages[1])).toBe('Removed.')
		})
		await settle(chat)
		expect(chat.messages).toHaveLength(2)
		expect(chat.messages[1]?.parts.find(part => part.type === 'tool-remove')).toMatchObject({
			state: 'output-available',
			output: { removed: true },
		})
	})

	it('is pending from the send until the reply has something to show', async () => {
		let stream: ReadableStreamDefaultController<UIMessageChunk> | undefined
		const transport: ChatTransport<UIMessage> = {
			async sendMessages() {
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
		const { chat } = mount(() => createAiChat({ transport }))
		expect(chat.pending).toBe(false)
		const sent = chat.sendMessage({ text: 'Hi' })
		await vi.waitFor(() => expect(stream).toBeDefined())
		flush()
		expect(chat.pending).toBe(true)

		stream!.enqueue({ type: 'start', messageId: 'reply' })
		stream!.enqueue({ type: 'start-step' })
		stream!.enqueue({ type: 'text-start', id: 'text' })
		await vi.waitFor(() => {
			flush()
			expect(chat.messages[1]?.parts.some(part => part.type === 'text')).toBe(true)
		})
		expect(chat.status).toBe('streaming')
		expect(chat.pending).toBe(true)

		stream!.enqueue({ type: 'text-delta', id: 'text', delta: 'Hello' })
		await vi.waitFor(() => {
			flush()
			expect(text(chat.messages[1])).toBe('Hello')
		})
		expect(chat.pending).toBe(false)

		stream!.enqueue({ type: 'text-end', id: 'text' })
		stream!.enqueue({ type: 'finish-step' })
		stream!.enqueue({ type: 'start-step' })
		stream!.enqueue({ type: 'text-start', id: 'second' })
		await vi.waitFor(() => {
			flush()
			expect(chat.pending).toBe(true)
		})

		stream!.close()
		await sent
		flush()
		expect(chat.pending).toBe(false)
	})

	it('stops the stream when its owner is disposed', async () => {
		let signal: AbortSignal | undefined
		const transport: ChatTransport<UIMessage> = {
			async sendMessages(options) {
				signal = options.abortSignal
				return new ReadableStream<UIMessageChunk>({ start: () => {} })
			},
			async reconnectToStream() {
				return null
			},
		}
		const { chat, dispose } = mount(() => createAiChat({ transport }))
		void chat.sendMessage({ text: 'Hi' })
		await vi.waitFor(() => expect(signal).toBeDefined())
		dispose()
		await vi.waitFor(() => expect(signal?.aborted).toBe(true))
	})

	it('works without an owner', () => {
		const chat = createAiChat()
		expect(getOwner()).toBeNull()
		expect(chat.messages).toEqual([])
	})
})
