import type { ChatTransport, UIMessage } from 'ai'
import {
	clone,
	createIds,
	createWriter,
	DEFAULT_ERROR,
	DEFAULT_TEXT,
	pendingTools,
	reserveIds,
	warn,
	type ScriptEvent,
} from './events.js'
import { messageText, toEvents, toolCalls, toParts, type Part, type ToolCallSummary } from './parts.js'
import { play, plan } from './stream.js'
import type {
	AiSdkChat,
	AssistantInput,
	AssistantTurnContext,
	ChatFallback,
	CreateChatOptions,
	MessageWriter,
	PendingToolCall,
} from './types.js'

type Turn<M extends UIMessage> = {
	role: M['role']
	messageId: string
	events: ScriptEvent[]
	metadata?: unknown
	/** Absent only on a continuation turn before a transcript resolves it. */
	message?: M
	resolve?: (context: AssistantTurnContext<M>) => void
	continuation?: boolean
	lastEvents?: ScriptEvent[]
}
type Pending = ReturnType<typeof pendingTools>[number] & { summary?: ToolCallSummary }

/**
 * A scripted AI SDK conversation that streams through a real `ChatTransport`, with no model or network.
 * Generic over the UI message type, like the chat it feeds.
 */
export const createChat = <M extends UIMessage = UIMessage>(options: CreateChatOptions<M> = {}): AiSdkChat<M> => {
	const ids = createIds(options)
	const createdAt = (
		options.now instanceof Date ? options.now : new Date(options.now ?? '2026-01-01T00:00:00.000Z')
	).toISOString()
	const stamp = () => ({ createdAt })
	const turns: Turn<M>[] = []
	const sleeps: ScriptEvent[] = []

	const message = (id: string, role: M['role'], metadata: unknown, parts: Part[]) =>
		({
			id,
			role,
			metadata,
			parts:
				role === 'user'
					? parts.map(part => {
							if (part.type !== 'text') return part
							const { state: _state, ...rest } = part
							return rest
						})
					: parts,
		}) as M

	for (const existing of options.messages ?? []) {
		const copy = clone(existing)
		const events = toEvents(copy.parts as Part[])
		ids.message.reserve(copy.id)
		reserveIds(ids, events)
		turns.push({ role: copy.role, message: copy, messageId: copy.id, events, metadata: copy.metadata })
	}

	const writerFor = (events: ScriptEvent[]) => createWriter(events, ids) as MessageWriter<M>

	const matchIndex = (messages: readonly M[]) => {
		const known = new Set(messages.map(item => item.id))
		let index = -1
		for (const [at, turn] of turns.entries()) if (known.has(turn.messageId)) index = at
		if (index !== -1) return index
		const tail = messages.at(-1)
		if (!tail) return -1
		return turns.findIndex(
			turn => turn.message && turn.role === tail.role && messageText(turn.message) === messageText(tail),
		)
	}
	const nextAssistant = (from: number) => {
		for (let at = from; at < turns.length; at++) if (turns[at]!.role === 'assistant') return at
		return -1
	}
	const previousAssistant = (before: number) => {
		for (let at = before - 1; at >= 0; at--) if (turns[at]!.role === 'assistant') return at
		return -1
	}
	const replyIndex = (messages: readonly M[], messageId?: string) => {
		if (messageId) {
			const at = turns.findIndex(turn => turn.messageId === messageId)
			if (turns[at]?.role === 'assistant') return at
			if (at !== -1) return nextAssistant(at + 1)
		}
		return nextAssistant(matchIndex(messages) + 1)
	}

	const build = (input: AssistantInput<M>, events: ScriptEvent[]): Part[] => {
		if (typeof input === 'string') {
			writerFor(events).text(input)
			return toParts(events)
		}
		if (typeof input === 'function') {
			input({ writer: writerFor(events) })
			reserveIds(ids, events)
			return toParts(events)
		}
		const parts = clone(input) as Part[]
		const parsed = toEvents(parts)
		reserveIds(ids, parsed)
		events.push(...parsed)
		return parts
	}

	const fallbackTurn = (fallback: ChatFallback<M>, messages: M[]): Turn<M> => {
		const events: ScriptEvent[] = []
		const parts = build(
			typeof fallback === 'function' ? context => fallback({ writer: context.writer, messages }) : fallback,
			events,
		)
		const metadata = stamp()
		const messageId = ids.message.take()
		return { role: 'assistant', messageId, message: message(messageId, 'assistant', metadata, parts), events, metadata }
	}

	const isPaused = () => {
		const tail = turns.at(-1)
		if (tail?.role !== 'assistant') return false
		return tail.resolve !== undefined || pendingTools(tail.events).length > 0
	}

	const pendingCalls = (index: number, messages: M[]): Pending[] => {
		const at = previousAssistant(index)
		const turn = turns[at]
		if (!turn) return []
		const events = turn.resolve ? (turn.lastEvents ?? materialize(at, messages).events) : turn.events
		const pending = pendingTools(events)
		if (!pending.length) return []
		const live = messages.find(item => item.id === turn.messageId)
		const summaries = live ? toolCalls(live) : []
		return pending.map(call => ({
			...call,
			summary: summaries.find(summary => summary.toolCallId === call.input.toolCallId),
		}))
	}

	const toPendingCall = (call: Pending) => {
		const approved = call.approval ? call.summary?.approval?.approved : undefined
		const output = call.approval
			? approved === true
				? call.approval.output
				: undefined
			: call.summary?.state === 'output-available'
				? call.summary.output
				: undefined
		return {
			name: call.input.name,
			toolCallId: call.input.toolCallId,
			input: call.summary?.input ?? call.input.input,
			output,
			...(call.approval ? { approved: approved === true, denied: approved === false } : {}),
		} as PendingToolCall<never>
	}

	const materialize = (index: number, messages: M[]): Turn<M> => {
		const turn = turns[index]!
		const resolve = turn.resolve
		if (!resolve) throw new Error('Only continuation turns materialize from a transcript.')
		const events: ScriptEvent[] = [...turn.events, { kind: 'step-start' }]
		const pending = pendingCalls(index, messages)
		if (!pending.length)
			warn('A continuation turn resolved without a pending tool call. Its toolCall context is empty.')
		for (const call of pending) {
			if (!call.approval || call.summary?.state !== 'approval-responded') continue
			const { toolCallId, providerExecuted, toolMetadata, dynamic } = call.input
			const fields = { toolCallId, providerExecuted, toolMetadata, dynamic }
			if (!call.summary.approval?.approved) events.push({ kind: 'tool-denied', toolCallId })
			else if (call.approval.errorText !== undefined)
				events.push({ kind: 'tool-error', errorText: call.approval.errorText, ...fields })
			else events.push({ kind: 'tool-output', output: call.approval.output, ...fields })
		}
		const calls = pending.map(toPendingCall)
		resolve({ writer: writerFor(events), messages, toolCall: calls.at(-1), toolCalls: calls })
		reserveIds(ids, events)
		turn.lastEvents = events
		const metadata = turn.metadata === undefined ? stamp() : clone(turn.metadata)
		return {
			role: 'assistant',
			messageId: turn.messageId,
			message: message(turn.messageId, 'assistant', metadata, toParts(events)),
			events,
			metadata,
			continuation: true,
		}
	}

	const add = (turn: Turn<M>) => {
		turns.push(turn)
		return chat
	}

	const chat: AiSdkChat<M> = {
		user(text = DEFAULT_TEXT, userOptions = {}) {
			const events = sleeps.splice(0)
			const own: ScriptEvent[] = [{ kind: 'text', id: 'text-1', text, options: { mode: 'instant' } }]
			for (const { type: _type, ...file } of userOptions.files ?? []) own.push({ kind: 'file', part: clone(file) })
			events.push(...own)
			const metadata = userOptions.metadata === undefined ? stamp() : clone(userOptions.metadata)
			const messageId = ids.message.take(userOptions.id)
			return add({
				role: 'user',
				message: message(messageId, 'user', metadata, toParts(own)),
				messageId,
				events,
				metadata,
			})
		},
		assistant(input = DEFAULT_TEXT, assistantOptions = {}) {
			const events = sleeps.splice(0)
			const continuation = isPaused()
			if (typeof input === 'function' && continuation)
				return add({
					role: 'assistant',
					messageId: ids.message.take(assistantOptions.id),
					events,
					metadata: assistantOptions.metadata === undefined ? undefined : clone(assistantOptions.metadata),
					resolve: input,
					continuation,
				})
			if (continuation) events.push({ kind: 'step-start' })
			const parts = build(input, events)
			const metadata = assistantOptions.metadata === undefined ? stamp() : clone(assistantOptions.metadata)
			const messageId = ids.message.take(assistantOptions.id)
			return add({
				role: 'assistant',
				message: message(messageId, 'assistant', metadata, parts),
				messageId,
				events,
				metadata,
				continuation: continuation || undefined,
			})
		},
		error(errorText = DEFAULT_ERROR) {
			const events = sleeps.splice(0)
			events.push({ kind: 'error', errorText })
			const metadata = stamp()
			const messageId = ids.message.take()
			return add({
				role: 'assistant',
				message: message(messageId, 'assistant', metadata, []),
				messageId,
				events,
				metadata,
			})
		},
		sleep(delayMs) {
			sleeps.push({ kind: 'sleep', delayMs, phase: 'before-start' })
			return chat
		},
		get(count) {
			const firstContinuation = turns.findIndex(turn => turn.resolve !== undefined)
			const available = firstContinuation === -1 ? turns.length : firstContinuation
			const total = count ?? available
			if (!Number.isInteger(total) || total < 0) throw new RangeError('count must be a non-negative integer.')
			if (firstContinuation !== -1 && total > firstContinuation)
				throw new Error('get() cannot materialize a continuation turn without a live transcript.')
			return turns.slice(0, total).map(turn => clone(turn.message!))
		},
		next(messages) {
			const after = matchIndex(messages)
			const turn = turns.slice(after + 1).find(item => item.role === 'user')
			return turn?.message ? clone(turn.message) : null
		},
		transport(transportOptions = {}) {
			const last = turns[previousAssistant(turns.length)]
			if (last && !last.resolve && pendingTools(last.events).some(call => call.approval))
				warn(
					'The last scripted assistant turn requests approval but no continuation turn follows. The decision will have no response.',
				)
			const delayMs = 'delayMs' in transportOptions ? transportOptions.delayMs : 50
			const resolveTurn = (messages: M[], messageId?: string) => {
				const index = replyIndex(messages, messageId)
				const turn = index === -1 ? undefined : turns[index]
				if (turn) return turn.resolve ? materialize(index, messages) : turn
				if (transportOptions.fallback !== undefined) return fallbackTurn(transportOptions.fallback, messages)
			}
			const transport: ChatTransport<M> = {
				async sendMessages({ messages, messageId, abortSignal, trigger }) {
					const turn = resolveTurn(messages, trigger === 'regenerate-message' ? messageId : undefined)
					if (!turn) throw new Error('No assistant response found for this transcript.')
					const steps = plan(turn.events, {
						delayMs,
						messageId: turn.continuation ? undefined : turn.messageId,
						messageMetadata: turn.metadata,
					})
					return play(steps, abortSignal)
				},
				async reconnectToStream() {
					return null
				},
			}
			return transport
		},
	}
	return chat
}
