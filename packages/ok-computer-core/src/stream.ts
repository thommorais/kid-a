import type { UIMessageChunk } from 'ai'
import { unhandled, type ScriptEvent } from './events.js'

type Step = { kind: 'chunk'; chunk: UIMessageChunk } | { kind: 'sleep'; delayMs: number } | { kind: 'close' }

type PlanOptions = {
	delayMs?: number
	messageId?: string
	messageMetadata?: unknown
}

const words = (text: string) => text.match(/\S+\s*/g) ?? [text]

const chunk = (value: unknown): Step => ({ kind: 'chunk', chunk: value as UIMessageChunk })

const streamText = (steps: Step[], event: Extract<ScriptEvent, { kind: 'text' | 'reasoning' }>, delayMs?: number) => {
	const { kind, id, text, options } = event
	steps.push(chunk({ type: `${kind}-start`, id }))
	const deltas = options.mode === 'instant' ? [text] : words(text)
	const delay = options.delayMs ?? delayMs
	for (const delta of deltas) {
		if (delay) steps.push({ kind: 'sleep', delayMs: delay })
		steps.push(chunk({ type: `${kind}-delta`, id, delta }))
	}
	steps.push(chunk({ type: `${kind}-end`, id }))
}

/** Orders a turn's log into AI SDK chunks and waits. Sleeps scripted before the turn run before `start`. */
export const plan = (events: readonly ScriptEvent[], options: PlanOptions): Step[] => {
	const steps: Step[] = []
	let index = 0
	for (; index < events.length; index++) {
		const event = events[index]!
		if (event.kind !== 'sleep' || event.phase !== 'before-start') break
		steps.push({ kind: 'sleep', delayMs: event.delayMs })
	}
	steps.push(chunk({ type: 'start', messageId: options.messageId, messageMetadata: options.messageMetadata }))
	for (const event of events.slice(index)) {
		switch (event.kind) {
			case 'sleep':
				steps.push({ kind: 'sleep', delayMs: event.delayMs })
				break
			case 'text':
			case 'reasoning':
				streamText(steps, event, options.delayMs)
				break
			case 'data':
				steps.push(chunk({ type: `data-${event.name}`, id: event.id, data: event.data, transient: event.transient }))
				break
			case 'tool-input':
				steps.push(
					chunk({
						type: 'tool-input-available',
						toolCallId: event.toolCallId,
						toolName: event.name,
						input: event.input,
						providerExecuted: event.providerExecuted,
						toolMetadata: event.toolMetadata,
						dynamic: event.dynamic,
						title: event.title,
					}),
				)
				break
			case 'tool-approval-request':
				steps.push(chunk({ type: 'tool-approval-request', approvalId: event.approvalId, toolCallId: event.toolCallId }))
				break
			case 'tool-output':
				steps.push(
					chunk({
						type: 'tool-output-available',
						toolCallId: event.toolCallId,
						output: event.output,
						preliminary: event.preliminary,
						providerExecuted: event.providerExecuted,
						toolMetadata: event.toolMetadata,
						dynamic: event.dynamic,
					}),
				)
				break
			case 'tool-error':
				steps.push(
					chunk({
						type: 'tool-output-error',
						toolCallId: event.toolCallId,
						errorText: event.errorText,
						providerExecuted: event.providerExecuted,
						toolMetadata: event.toolMetadata,
						dynamic: event.dynamic,
					}),
				)
				break
			case 'tool-denied':
				steps.push(chunk({ type: 'tool-output-denied', toolCallId: event.toolCallId }))
				break
			case 'error':
				steps.push(chunk({ type: 'error', errorText: event.errorText }), { kind: 'close' })
				return steps
			case 'file':
			case 'reasoning-file':
				steps.push(
					chunk({
						type: event.kind,
						mediaType: event.part.mediaType,
						url: event.part.url,
						providerMetadata: event.part.providerMetadata,
					}),
				)
				break
			case 'source-url':
			case 'source-document':
			case 'custom':
				steps.push(chunk({ ...event.part, type: event.kind }))
				break
			case 'step-start':
				steps.push(chunk({ type: 'start-step' }))
				break
			default:
				unhandled(event)
		}
	}
	steps.push(chunk({ type: 'finish', finishReason: 'stop', messageMetadata: options.messageMetadata }), {
		kind: 'close',
	})
	return steps
}

const wait = (delayMs: number, signal?: AbortSignal) =>
	new Promise<void>(resolve => {
		if (signal?.aborted) return resolve()
		const done = () => {
			clearTimeout(timer)
			signal?.removeEventListener('abort', done)
			resolve()
		}
		const timer = setTimeout(done, delayMs)
		signal?.addEventListener('abort', done, { once: true })
	})

/** Plays the steps in real time. An abort after `start` ends the stream with an `abort` chunk. */
export const play = (steps: readonly Step[], signal?: AbortSignal): ReadableStream<UIMessageChunk> => {
	let cancelled = false
	return new ReadableStream<UIMessageChunk>({
		async start(controller) {
			let started = false
			const stop = () => {
				if (started) controller.enqueue({ type: 'abort', reason: 'aborted' })
				controller.close()
			}
			for (const step of steps) {
				if (cancelled) return
				if (signal?.aborted) return stop()
				if (step.kind === 'sleep') {
					await wait(step.delayMs, signal)
					if (signal?.aborted) return stop()
					if (cancelled) return
					continue
				}
				if (step.kind === 'close') return controller.close()
				controller.enqueue(step.chunk)
				if (step.chunk.type === 'start') started = true
			}
			controller.close()
		},
		cancel() {
			cancelled = true
		},
	})
}
