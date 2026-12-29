import type { UIDataTypes, UITools } from 'ai'
import type {
	CustomKind,
	EventWriter,
	FilePayload,
	JsonRecord,
	ReasoningFilePayload,
	SourceDocumentPayload,
	SourceUrlPayload,
	StreamTextOptions,
	ToolHandle,
} from './types.js'

export const DEFAULT_TEXT = 'Summarize the uploaded receipt.'
export const DEFAULT_REASONING = 'I need to inspect the available context before answering.'
export const DEFAULT_ERROR = 'An error occurred.'

type ToolFields = {
	toolCallId: string
	providerExecuted?: boolean
	toolMetadata?: JsonRecord
	dynamic?: boolean
}
export type ToolInputEvent = ToolFields & { kind: 'tool-input'; name: string; title?: string; input: unknown }
export type ApprovalEvent = {
	kind: 'tool-approval-request'
	toolCallId: string
	approvalId: string
	output?: unknown
	errorText?: string
}

/** One entry of a turn's log. A turn's parts and its stream both derive from the log. */
export type ScriptEvent =
	| { kind: 'text' | 'reasoning'; id: string; text: string; options: StreamTextOptions }
	| { kind: 'sleep'; delayMs: number; phase: 'before-start' | 'after-start' }
	| { kind: 'data'; name: string; id?: string; data: unknown; transient?: boolean }
	| { kind: 'error'; errorText: string }
	| ToolInputEvent
	| ApprovalEvent
	| (ToolFields & { kind: 'tool-output'; output: unknown; preliminary?: boolean })
	| (ToolFields & { kind: 'tool-error'; errorText: string })
	| { kind: 'tool-denied'; toolCallId: string }
	| { kind: 'source-url'; part: SourceUrlPayload }
	| { kind: 'source-document'; part: SourceDocumentPayload }
	| { kind: 'file'; part: FilePayload }
	| { kind: 'reasoning-file'; part: ReasoningFilePayload }
	| { kind: 'custom'; part: { kind: CustomKind; providerMetadata?: JsonRecord } }
	| { kind: 'step-start' }

export const clone = <T>(value: T): T => structuredClone(value)

export const unhandled = (value: never): never => {
	throw new Error(`Unhandled variant: ${JSON.stringify(value)}`)
}

export const warn = (message: string): void => {
	// oxlint-disable-next-line no-console
	console.warn(`[ok-computer/ai-sdk] ${message}`)
}

type Sequence = { reserve: (id: string) => void; take: (explicit?: string) => string }
export type ChatIds = { message: Sequence; toolCall: Sequence; source: Sequence; approval: Sequence }

const sequence = (prefix: string): Sequence => {
	const used = new Set<string>()
	let count = 0
	const reserve = (id: string) => {
		used.add(id)
		const rest = id.startsWith(`${prefix}-`) ? id.slice(prefix.length + 1) : ''
		if (!/^\d+$/.test(rest)) return
		const value = Number(rest)
		if (Number.isSafeInteger(value)) count = Math.max(count, value)
	}
	const next = () => {
		let id: string
		do {
			count += 1
			id = `${prefix}-${count}`
		} while (used.has(id))
		reserve(id)
		return id
	}
	return {
		reserve,
		take: (explicit?: string) => {
			if (explicit === undefined) return next()
			reserve(explicit)
			return explicit
		},
	}
}

export const createIds = (prefixes: {
	messageIdPrefix?: string
	toolCallIdPrefix?: string
	sourceIdPrefix?: string
	approvalIdPrefix?: string
}): ChatIds => ({
	message: sequence(prefixes.messageIdPrefix ?? 'msg'),
	toolCall: sequence(prefixes.toolCallIdPrefix ?? 'call'),
	source: sequence(prefixes.sourceIdPrefix ?? 'source'),
	approval: sequence(prefixes.approvalIdPrefix ?? 'approval'),
})

/** Keeps generated ids from colliding with ids the log already holds. */
export const reserveIds = (ids: ChatIds, events: readonly ScriptEvent[]): void => {
	for (const event of events) {
		switch (event.kind) {
			case 'tool-approval-request':
				ids.approval.reserve(event.approvalId)
				ids.toolCall.reserve(event.toolCallId)
				break
			case 'tool-input':
			case 'tool-output':
			case 'tool-error':
			case 'tool-denied':
				ids.toolCall.reserve(event.toolCallId)
				break
			case 'source-url':
			case 'source-document':
				ids.source.reserve(event.part.sourceId)
				break
		}
	}
}

/** Tool inputs with no final output, error or denial yet, with their approval request if any. */
export const pendingTools = (
	events: readonly ScriptEvent[],
): Array<{ input: ToolInputEvent; approval: ApprovalEvent | undefined }> => {
	const settled = new Set<string>()
	for (const event of events) {
		if (
			(event.kind === 'tool-output' && !event.preliminary) ||
			event.kind === 'tool-error' ||
			event.kind === 'tool-denied'
		)
			settled.add(event.toolCallId)
	}
	return events.flatMap(event =>
		event.kind === 'tool-input' && !settled.has(event.toolCallId)
			? [
					{
						input: event,
						approval: events.find(
							(other): other is ApprovalEvent =>
								other.kind === 'tool-approval-request' && other.toolCallId === event.toolCallId,
						),
					},
				]
			: [],
	)
}

export const createWriter = <DATA extends UIDataTypes, TOOLS extends UITools>(
	events: ScriptEvent[],
	ids: ChatIds,
): EventWriter<DATA, TOOLS> => {
	const partId = (kind: string) => `${kind}-${events.length + 1}`
	const writer: EventWriter<DATA, TOOLS> = {
		text(text = DEFAULT_TEXT, options = {}) {
			events.push({ kind: 'text', id: options.id ?? partId('text'), text, options })
			return writer
		},
		reasoning(text = DEFAULT_REASONING, options = {}) {
			events.push({ kind: 'reasoning', id: options.id ?? partId('reasoning'), text, options })
			return writer
		},
		sleep(delayMs) {
			events.push({ kind: 'sleep', delayMs, phase: 'after-start' })
			return writer
		},
		data(part) {
			const { type, id, data, transient } = clone(part)
			events.push({ kind: 'data', name: type.slice('data-'.length), id, data, transient })
			return writer
		},
		error(errorText = DEFAULT_ERROR) {
			events.push({ kind: 'error', errorText })
			return writer
		},
		tool(name, options = {}) {
			const settings = clone(options)
			const fields: ToolFields = {
				toolCallId: ids.toolCall.take(settings.toolCallId),
				providerExecuted: settings.providerExecuted,
				toolMetadata: settings.toolMetadata,
				dynamic: settings.dynamic,
			}
			events.push({ kind: 'tool-input', name, title: settings.title, input: settings.input ?? {}, ...fields })
			const settle = (method: string) => {
				if (settings.needsApproval)
					throw new Error(`A needsApproval tool call resolves from the user's decision; remove the ${method}() call.`)
			}
			const handle: ToolHandle<TOOLS[typeof name]['output']> = {
				sleep(delayMs) {
					events.push({ kind: 'sleep', delayMs, phase: 'after-start' })
					return handle
				},
				output(output, outputOptions = {}) {
					settle('output')
					events.push({ kind: 'tool-output', output: clone(output), preliminary: outputOptions.preliminary, ...fields })
					return handle
				},
				error(errorText = 'Tool call failed.') {
					settle('error')
					events.push({ kind: 'tool-error', errorText, ...fields })
					return handle
				},
				denied() {
					settle('denied')
					events.push({ kind: 'tool-denied', toolCallId: fields.toolCallId })
					return handle
				},
			}
			if (settings.needsApproval) {
				events.push({
					kind: 'tool-approval-request',
					toolCallId: fields.toolCallId,
					approvalId: ids.approval.take(settings.approvalId),
					output: settings.output,
					errorText: settings.errorText,
				})
				return handle
			}
			if (settings.output !== undefined) handle.output(settings.output)
			if (settings.errorText !== undefined) handle.error(settings.errorText)
			return handle
		},
		sourceUrl(overrides = {}) {
			const part = clone(overrides)
			events.push({
				kind: 'source-url',
				part: {
					sourceId: ids.source.take(part.sourceId),
					url: part.url ?? 'https://ai-sdk.dev/docs',
					title: part.title ?? 'AI SDK Docs',
					providerMetadata: part.providerMetadata,
				},
			})
			return writer
		},
		sourceDocument(overrides = {}) {
			const part = clone(overrides)
			events.push({
				kind: 'source-document',
				part: {
					sourceId: ids.source.take(part.sourceId),
					mediaType: part.mediaType ?? 'text/markdown',
					title: part.title ?? 'Retrieved document',
					filename: part.filename,
					providerMetadata: part.providerMetadata,
				},
			})
			return writer
		},
		file(overrides = {}) {
			events.push({
				kind: 'file',
				part: {
					mediaType: 'image/png',
					filename: 'receipt.png',
					url: 'https://example.com/receipt.png',
					...clone(overrides),
				},
			})
			return writer
		},
		reasoningFile(overrides = {}) {
			events.push({
				kind: 'reasoning-file',
				part: { mediaType: 'text/plain', url: 'data:text/plain;base64,cmVhc29uaW5n', ...clone(overrides) },
			})
			return writer
		},
		custom(kind = 'test.output') {
			events.push({ kind: 'custom', part: { kind } })
			return writer
		},
		stepStart() {
			events.push({ kind: 'step-start' })
			return writer
		},
	}
	return writer
}
