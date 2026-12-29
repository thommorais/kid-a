import type { UIMessage } from 'ai'
import { unhandled, type ScriptEvent } from './events.js'
import type { CustomKind, FilePayload, SourceDocumentPayload, SourceUrlPayload } from './types.js'

/** A loose view of an AI SDK part. The public API keeps the precise types. */
export type Part = { type: string; [key: string]: unknown }

type ToolPart = Part & {
	toolCallId: string
	state: string
	toolName?: string
	title?: string
	toolMetadata?: Record<string, unknown>
	providerExecuted?: boolean
	input?: unknown
	output?: unknown
	errorText?: string
	approval?: { id: string; approved?: boolean; reason?: string }
}

export type ToolCallSummary = {
	toolCallId: string
	name: string
	dynamic?: boolean
	input: unknown
	output: unknown
	errorText?: string
	state: string
	approval?: { id: string; approved?: boolean; reason?: string }
}

const isTool = (part: Part): part is ToolPart =>
	(part.type === 'dynamic-tool' || part.type.startsWith('tool-')) && 'toolCallId' in part

const toolName = (part: ToolPart) => (part.type === 'dynamic-tool' ? (part.toolName ?? '') : part.type.slice(5))

const upsert = (parts: Part[], part: Part) => {
	const index = part.id ? parts.findIndex(other => other.type === part.type && other.id === part.id) : -1
	if (index === -1) parts.push(part)
	else parts[index] = part
}

const updateTool = (parts: Part[], toolCallId: string, patch: Record<string, unknown>) => {
	const index = parts.findIndex(part => isTool(part) && part.toolCallId === toolCallId)
	if (index !== -1) parts[index] = { ...parts[index]!, ...patch }
}

/** Builds the final message parts a turn's log produces. */
export const toParts = (events: readonly ScriptEvent[]): Part[] => {
	const parts: Part[] = []
	for (const event of events) {
		switch (event.kind) {
			case 'text':
			case 'reasoning':
				parts.push({ type: event.kind, text: event.text, state: 'done' })
				break
			case 'data':
				if (!event.transient) upsert(parts, { type: `data-${event.name}`, id: event.id, data: event.data })
				break
			case 'tool-input':
				upsert(parts, {
					type: event.dynamic ? 'dynamic-tool' : `tool-${event.name}`,
					...(event.dynamic ? { toolName: event.name } : {}),
					toolCallId: event.toolCallId,
					title: event.title,
					toolMetadata: event.toolMetadata,
					providerExecuted: event.providerExecuted,
					state: 'input-available',
					input: event.input,
				})
				break
			case 'tool-approval-request':
				updateTool(parts, event.toolCallId, { state: 'approval-requested', approval: { id: event.approvalId } })
				break
			case 'tool-output':
				updateTool(parts, event.toolCallId, {
					state: 'output-available',
					output: event.output,
					preliminary: event.preliminary,
					providerExecuted: event.providerExecuted,
					toolMetadata: event.toolMetadata,
				})
				break
			case 'tool-error':
				updateTool(parts, event.toolCallId, {
					state: 'output-error',
					errorText: event.errorText,
					providerExecuted: event.providerExecuted,
					toolMetadata: event.toolMetadata,
				})
				break
			case 'tool-denied':
				updateTool(parts, event.toolCallId, { state: 'output-denied' })
				break
			case 'source-url':
			case 'source-document':
			case 'file':
			case 'reasoning-file':
			case 'custom':
				parts.push({ ...event.part, type: event.kind })
				break
			case 'step-start':
				parts.push({ type: 'step-start' })
				break
			case 'sleep':
			case 'error':
				break
			default:
				unhandled(event)
		}
	}
	return parts
}

const toolEvents = (part: ToolPart): ScriptEvent[] => {
	const dynamic = part.type === 'dynamic-tool' ? { dynamic: true } : {}
	const fields = {
		toolCallId: part.toolCallId,
		providerExecuted: part.providerExecuted,
		toolMetadata: part.toolMetadata,
	}
	const events: ScriptEvent[] = [
		{
			kind: 'tool-input',
			name: toolName(part),
			title: part.title,
			input: 'input' in part ? part.input : {},
			...fields,
			...dynamic,
		},
	]
	if ((part.state === 'approval-requested' || part.state === 'approval-responded') && part.approval)
		events.push({ kind: 'tool-approval-request', toolCallId: part.toolCallId, approvalId: part.approval.id })
	if (part.state === 'output-available')
		events.push({ kind: 'tool-output', output: part.output, ...fields, ...dynamic })
	if (part.state === 'output-error')
		events.push({ kind: 'tool-error', errorText: part.errorText ?? '', ...fields, ...dynamic })
	if (part.state === 'output-denied') events.push({ kind: 'tool-denied', toolCallId: part.toolCallId })
	return events
}

/** Turns existing message parts back into a log, so a static reply streams like a scripted one. */
export const toEvents = (parts: readonly Part[]): ScriptEvent[] => {
	const events: ScriptEvent[] = []
	for (const part of parts) {
		if (part.type === 'text' || part.type === 'reasoning') {
			const kind = part.type
			events.push({ kind, id: `${kind}-${events.length + 1}`, text: String(part.text), options: { mode: 'instant' } })
		} else if (part.type.startsWith('data-')) {
			events.push({ kind: 'data', name: part.type.slice(5), id: part.id as string | undefined, data: part.data })
		} else if (isTool(part)) {
			events.push(...toolEvents(part))
		} else if (part.type === 'source-url') {
			events.push({ kind: 'source-url', part: part as unknown as SourceUrlPayload })
		} else if (part.type === 'source-document') {
			events.push({ kind: 'source-document', part: part as unknown as SourceDocumentPayload })
		} else if (part.type === 'file' || part.type === 'reasoning-file') {
			events.push({ kind: part.type, part: part as unknown as FilePayload })
		} else if (part.type === 'custom') {
			events.push({ kind: 'custom', part: part as unknown as { kind: CustomKind } })
		} else if (part.type === 'step-start') {
			events.push({ kind: 'step-start' })
		}
	}
	return events
}

export const toolCalls = (message: UIMessage): ToolCallSummary[] =>
	(message.parts as Part[]).filter(isTool).map(part => ({
		toolCallId: part.toolCallId,
		name: toolName(part),
		dynamic: part.type === 'dynamic-tool' || undefined,
		input: part.input,
		output: part.state === 'output-available' ? part.output : undefined,
		errorText: part.state === 'output-error' ? part.errorText : undefined,
		state: part.state,
		approval: part.approval
			? { id: part.approval.id, approved: part.approval.approved, reason: part.approval.reason }
			: undefined,
	}))

export const messageText = (message: UIMessage): string =>
	(message.parts as Part[])
		.filter(part => part.type === 'text')
		.map(part => part.text)
		.join('')
