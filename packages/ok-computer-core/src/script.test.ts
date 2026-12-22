import { readUIMessageStream, type ChatTransport, type UIMessage, type UIMessageChunk } from 'ai'
import { describe, expect, it, vi } from 'vitest'
import { createChat } from './index.js'

type Send = Parameters<ChatTransport<UIMessage>['sendMessages']>[0]

const send = <M extends UIMessage>(transport: ChatTransport<M>, messages: M[], options: Partial<Send> = {}) =>
	transport.sendMessages({
		chatId: 'chat',
		trigger: 'submit-message',
		messageId: undefined,
		abortSignal: undefined,
		...options,
		messages,
	} as Parameters<ChatTransport<M>['sendMessages']>[0])

const chunks = async (stream: ReadableStream<UIMessageChunk>) => {
	const out: UIMessageChunk[] = []
	for await (const chunk of stream) out.push(chunk)
	return out
}

const last = async <M extends UIMessage>(stream: ReadableStream<UIMessageChunk>) => {
	let message: M | undefined
	for await (const next of readUIMessageStream<M>({ stream })) message = next
	return message
}

describe('createChat', () => {
	it('scripts turns with sequential ids and a fixed clock', () => {
		const chat = createChat().user('Hi').assistant('Hello there')
		expect(chat.get()).toEqual([
			{
				id: 'msg-1',
				role: 'user',
				metadata: { createdAt: '2026-01-01T00:00:00.000Z' },
				parts: [{ type: 'text', text: 'Hi' }],
			},
			{
				id: 'msg-2',
				role: 'assistant',
				metadata: { createdAt: '2026-01-01T00:00:00.000Z' },
				parts: [{ type: 'text', text: 'Hello there', state: 'done' }],
			},
		])
	})

	it('uses the default texts, custom prefixes and the given clock', () => {
		const chat = createChat({ messageIdPrefix: 'm', now: new Date('2030-05-01T00:00:00.000Z') })
			.user()
			.assistant()
		const [user, assistant] = chat.get()
		expect(user?.id).toBe('m-1')
		expect(user?.parts).toEqual([{ type: 'text', text: 'Summarize the uploaded receipt.' }])
		expect(assistant?.metadata).toEqual({ createdAt: '2030-05-01T00:00:00.000Z' })
	})

	it('returns clones, so callers cannot change the script', () => {
		const chat = createChat().user('Hi')
		const [message] = chat.get()
		message!.parts.length = 0
		expect(chat.get()[0]?.parts).toHaveLength(1)
	})

	it('continues ids after an existing transcript', () => {
		const chat = createChat({
			messages: [
				{ id: 'msg-1', role: 'user', parts: [{ type: 'text', text: 'Hi' }] },
				{ id: 'msg-7', role: 'assistant', parts: [{ type: 'text', text: 'Hello' }] },
			],
		}).user('Again')
		expect(chat.get().map(message => message.id)).toEqual(['msg-1', 'msg-7', 'msg-8'])
	})

	it('reads a count of messages and rejects a bad count', () => {
		const chat = createChat().user('Hi').assistant('Hello')
		expect(chat.get(1)).toHaveLength(1)
		expect(chat.get(0)).toEqual([])
		expect(() => chat.get(-1)).toThrow(RangeError)
		expect(() => chat.get(1.5)).toThrow(RangeError)
	})

	it('attaches files to a user turn', () => {
		const chat = createChat().user('Read this', {
			files: [{ type: 'file', mediaType: 'image/png', url: 'https://example.com/a.png', filename: 'a.png' }],
		})
		expect(chat.get()[0]?.parts).toEqual([
			{ type: 'text', text: 'Read this' },
			{ type: 'file', mediaType: 'image/png', url: 'https://example.com/a.png', filename: 'a.png' },
		])
	})

	it('finds the next scripted user message after a transcript', () => {
		const chat = createChat().user('One').assistant('A').user('Two').assistant('B')
		expect(chat.next([])?.id).toBe('msg-1')
		expect(chat.next(chat.get(2))?.id).toBe('msg-3')
		expect(chat.next(chat.get(4))).toBeNull()
		expect(chat.next([{ id: 'other', role: 'user', parts: [{ type: 'text', text: 'One' }] }])?.id).toBe('msg-3')
	})
})

describe('transport', () => {
	it('streams the scripted reply word by word', async () => {
		const chat = createChat().user('Hi').assistant('Hello there')
		const stream = await send(chat.transport({ delayMs: 0 }), chat.get(1))
		expect(await chunks(stream)).toEqual([
			{ type: 'start', messageId: 'msg-2', messageMetadata: { createdAt: '2026-01-01T00:00:00.000Z' } },
			{ type: 'text-start', id: 'text-1' },
			{ type: 'text-delta', id: 'text-1', delta: 'Hello ' },
			{ type: 'text-delta', id: 'text-1', delta: 'there' },
			{ type: 'text-end', id: 'text-1' },
			{ type: 'finish', finishReason: 'stop', messageMetadata: { createdAt: '2026-01-01T00:00:00.000Z' } },
		])
	})

	it('streams the same message that get() returns', async () => {
		const chat = createChat().user('Hi').assistant('Hello there')
		const message = await last(await send(chat.transport({ delayMs: 0 }), chat.get(1)))
		expect(message).toEqual(chat.get()[1])
	})

	it('waits between deltas and before a slept turn', async () => {
		vi.useFakeTimers()
		try {
			const chat = createChat().user('Hi').sleep(500).assistant('a b')
			const read = chunks(await send(chat.transport({ delayMs: 20 }), chat.get(1)))
			let done = false
			void read.then(() => (done = true))
			await vi.advanceTimersByTimeAsync(539)
			expect(done).toBe(false)
			await vi.advanceTimersByTimeAsync(1)
			expect(done).toBe(true)
		} finally {
			vi.useRealTimers()
		}
	})

	it('emits instant text as one delta', async () => {
		const chat = createChat()
			.user('Hi')
			.assistant(({ writer }) => writer.text('a b c', { mode: 'instant' }))
		const out = await chunks(await send(chat.transport(), chat.get(1)))
		expect(out.filter(chunk => chunk.type === 'text-delta')).toEqual([
			{ type: 'text-delta', id: 'text-1', delta: 'a b c' },
		])
	})

	it('picks the reply after the matching user turn', async () => {
		const chat = createChat().user('One').assistant('A').user('Two').assistant('B')
		const message = await last(await send(chat.transport({ delayMs: 0 }), chat.get(3)))
		expect(message?.id).toBe('msg-4')
	})

	it('streams a scripted error and ends without a finish chunk', async () => {
		const chat = createChat().user('Hi').error('Rate limited.')
		const out = await chunks(await send(chat.transport(), chat.get(1)))
		expect(out).toEqual([
			{ type: 'start', messageId: 'msg-2', messageMetadata: { createdAt: '2026-01-01T00:00:00.000Z' } },
			{ type: 'error', errorText: 'Rate limited.' },
		])
	})

	it('throws when no reply remains and no fallback is set', async () => {
		const chat = createChat().user('Hi').assistant('Hello')
		const messages = [
			...chat.get(),
			{ id: 'u', role: 'user' as const, parts: [{ type: 'text' as const, text: 'More' }] },
		]
		await expect(send(chat.transport(), messages)).rejects.toThrow('No assistant response found for this transcript.')
	})

	it('streams the fallback when the script runs out', async () => {
		const chat = createChat().user('Hi').assistant('Hello')
		const messages = [
			...chat.get(),
			{ id: 'u', role: 'user' as const, parts: [{ type: 'text' as const, text: 'More' }] },
		]
		const text = await last(await send(chat.transport({ delayMs: 0, fallback: 'That is all.' }), messages))
		expect(text?.parts).toEqual([{ type: 'text', text: 'That is all.', state: 'done' }])
		const seen = vi.fn()
		const written = await last(
			await send(
				chat.transport({
					delayMs: 0,
					fallback: ({ writer, messages: transcript }) => {
						seen(transcript.length)
						writer.reasoning('Thinking')
					},
				}),
				messages,
			),
		)
		expect(seen).toHaveBeenCalledWith(3)
		expect(written?.parts).toMatchObject([{ type: 'reasoning', text: 'Thinking', state: 'done' }])
	})

	it('regenerates the assistant message the client names', async () => {
		const chat = createChat().user('One').assistant('A').user('Two').assistant('B')
		const out = await chunks(
			await send(chat.transport({ delayMs: 0 }), chat.get(1), { trigger: 'regenerate-message', messageId: 'msg-2' }),
		)
		expect(out[0]).toMatchObject({ type: 'start', messageId: 'msg-2' })
	})

	it('closes with an abort chunk when the signal fires mid-stream', async () => {
		const chat = createChat().user('Hi').assistant('one two three')
		const controller = new AbortController()
		const stream = await send(chat.transport({ delayMs: 10 }), chat.get(1), { abortSignal: controller.signal })
		const out: UIMessageChunk[] = []
		for await (const chunk of stream) {
			out.push(chunk)
			if (chunk.type === 'text-start') controller.abort()
		}
		expect(out.at(-1)).toEqual({ type: 'abort', reason: 'aborted' })
		expect(out.some(chunk => chunk.type === 'finish')).toBe(false)
	})

	it('cannot reconnect to a stream', async () => {
		const transport = createChat().transport()
		await expect(transport.reconnectToStream({ chatId: 'chat' })).resolves.toBeNull()
	})
})

describe('writer', () => {
	it('materializes every part kind in order', () => {
		const chat = createChat()
			.user('Hi')
			.assistant(({ writer }) => {
				writer
					.reasoning()
					.stepStart()
					.text('Done')
					.sourceUrl()
					.sourceDocument({ title: 'Spec' })
					.file()
					.reasoningFile()
					.custom('acme.note')
				writer.tool('weather', { input: { city: 'Lisbon' }, output: { temp: 21 } })
			})
		expect(chat.get()[1]?.parts).toEqual([
			{ type: 'reasoning', text: 'I need to inspect the available context before answering.', state: 'done' },
			{ type: 'step-start' },
			{ type: 'text', text: 'Done', state: 'done' },
			{ type: 'source-url', sourceId: 'source-1', url: 'https://ai-sdk.dev/docs', title: 'AI SDK Docs' },
			{ type: 'source-document', sourceId: 'source-2', mediaType: 'text/markdown', title: 'Spec' },
			{ type: 'file', mediaType: 'image/png', filename: 'receipt.png', url: 'https://example.com/receipt.png' },
			{ type: 'reasoning-file', mediaType: 'text/plain', url: 'data:text/plain;base64,cmVhc29uaW5n' },
			{ type: 'custom', kind: 'acme.note' },
			{
				type: 'tool-weather',
				toolCallId: 'call-1',
				state: 'output-available',
				input: { city: 'Lisbon' },
				output: { temp: 21 },
			},
		])
	})

	it('streams tool latency, preliminary output and errors', async () => {
		const chat = createChat()
			.user('Hi')
			.assistant(({ writer }) => {
				writer
					.tool('search', { input: { q: 'a' } })
					.output({ hits: 0 }, { preliminary: true })
					.output({ hits: 3 })
				writer.tool('fetch', { dynamic: true, title: 'Fetch' }).error('Timed out.')
			})
		const out = await chunks(await send(chat.transport({ delayMs: 0 }), chat.get(1)))
		expect(out.slice(1, -1)).toEqual([
			{ type: 'tool-input-available', toolCallId: 'call-1', toolName: 'search', input: { q: 'a' } },
			{ type: 'tool-output-available', toolCallId: 'call-1', output: { hits: 0 }, preliminary: true },
			{ type: 'tool-output-available', toolCallId: 'call-1', output: { hits: 3 } },
			{
				type: 'tool-input-available',
				toolCallId: 'call-2',
				toolName: 'fetch',
				input: {},
				dynamic: true,
				title: 'Fetch',
			},
			{ type: 'tool-output-error', toolCallId: 'call-2', errorText: 'Timed out.', dynamic: true },
		])
		expect((await last(await send(chat.transport({ delayMs: 0 }), chat.get(1))))?.parts).toEqual(chat.get()[1]?.parts)
	})

	it('replaces a data part with the same id and drops transient parts', () => {
		const chat = createChat()
			.user('Hi')
			.assistant(({ writer }) => {
				writer
					.data({ type: 'data-progress', id: 'p', data: { step: 1 } })
					.data({ type: 'data-progress', id: 'p', data: { step: 2 } })
					.data({ type: 'data-toast', data: 'Saved', transient: true })
			})
		expect(chat.get()[1]?.parts).toEqual([{ type: 'data-progress', id: 'p', data: { step: 2 } }])
	})

	it('reserves explicit tool call and source ids', () => {
		const chat = createChat()
			.user('Hi')
			.assistant(({ writer }) => {
				writer.tool('a', { toolCallId: 'call-5', output: 1 })
				writer.tool('b', { output: 2 })
				writer.sourceUrl({ sourceId: 'source-3' }).sourceUrl()
			})
		const parts = chat.get()[1]?.parts ?? []
		expect(
			parts.map(part => ('toolCallId' in part ? part.toolCallId : 'sourceId' in part ? part.sourceId : '')),
		).toEqual(['call-5', 'call-6', 'source-3', 'source-4'])
	})

	it('accepts a parts array as a static reply', async () => {
		const chat = createChat()
			.user('Hi')
			.assistant([{ type: 'text', text: 'Static reply', state: 'done' }])
		const out = await chunks(await send(chat.transport({ delayMs: 0 }), chat.get(1)))
		expect(out.filter(chunk => chunk.type === 'text-delta')).toEqual([
			{ type: 'text-delta', id: 'text-1', delta: 'Static reply' },
		])
	})
})

describe('human in the loop', () => {
	const approved = (message: UIMessage, approvalId: string, isApproved: boolean): UIMessage => ({
		...message,
		parts: message.parts.map(part =>
			'toolCallId' in part && part.state === 'approval-requested'
				? { ...part, state: 'approval-responded', approval: { id: approvalId, approved: isApproved } }
				: part,
		) as UIMessage['parts'],
	})

	it('pauses on an unresolved tool call and continues with the client output', async () => {
		const seen = vi.fn()
		const chat = createChat()
			.user('Book it')
			.assistant(({ writer }) => {
				writer.tool('confirm', { input: { seat: '4A' } })
			})
			.assistant(({ writer, toolCall }) => {
				seen(toolCall)
				writer.text('Booked.')
			})
		expect(chat.get()).toHaveLength(2)
		expect(() => chat.get(3)).toThrow('get() cannot materialize a continuation turn without a live transcript.')
		const paused = chat.get()[1]!
		const answered: UIMessage = {
			...paused,
			parts: paused.parts.map(part =>
				part.type === 'tool-confirm' ? { ...part, state: 'output-available', output: { ok: true } } : part,
			) as UIMessage['parts'],
		}
		const out = await chunks(await send(chat.transport({ delayMs: 0 }), [chat.get()[0]!, answered]))
		expect(seen).toHaveBeenCalledWith({
			name: 'confirm',
			toolCallId: 'call-1',
			input: { seat: '4A' },
			output: { ok: true },
		})
		expect(out[0]).toEqual({ type: 'start', messageMetadata: { createdAt: '2026-01-01T00:00:00.000Z' } })
		expect(out[1]).toEqual({ type: 'start-step' })
		expect(out.filter(chunk => chunk.type === 'text-delta').map(chunk => chunk.delta)).toEqual(['Booked.'])
	})

	it('streams the gated output after approval', async () => {
		const seen = vi.fn()
		const chat = createChat()
			.user('Delete it')
			.assistant(({ writer }) => {
				writer.tool('remove', { input: { id: 7 }, needsApproval: true, output: { removed: true } })
			})
			.assistant(({ writer, toolCall }) => {
				seen(toolCall)
				writer.text('Removed.')
			})
		const [user, paused] = chat.get()
		expect(paused?.parts.at(-1)).toMatchObject({ state: 'approval-requested', approval: { id: 'approval-1' } })
		const out = await chunks(await send(chat.transport({ delayMs: 0 }), [user!, approved(paused!, 'approval-1', true)]))
		expect(out).toContainEqual({ type: 'tool-output-available', toolCallId: 'call-1', output: { removed: true } })
		expect(seen).toHaveBeenCalledWith({
			name: 'remove',
			toolCallId: 'call-1',
			input: { id: 7 },
			output: { removed: true },
			approved: true,
			denied: false,
		})
	})

	it('streams a denial when the user rejects the call', async () => {
		const chat = createChat()
			.user('Delete it')
			.assistant(({ writer }) => {
				writer.tool('remove', { needsApproval: true, output: { removed: true } })
			})
			.assistant(({ writer, toolCall }) => {
				writer.text(toolCall?.denied ? 'Kept it.' : 'Removed.')
			})
		const [user, paused] = chat.get()
		const out = await chunks(
			await send(chat.transport({ delayMs: 0 }), [user!, approved(paused!, 'approval-1', false)]),
		)
		expect(out).toContainEqual({ type: 'tool-output-denied', toolCallId: 'call-1' })
		expect(out.filter(chunk => chunk.type === 'text-delta').map(chunk => chunk.delta)).toEqual(['Kept ', 'it.'])
	})

	it('refuses to resolve a needsApproval call in the script', () => {
		expect(() =>
			createChat()
				.user('Hi')
				.assistant(({ writer }) => {
					writer.tool('remove', { needsApproval: true }).output(1)
				}),
		).toThrow("A needsApproval tool call resolves from the user's decision; remove the output() call.")
	})
})
