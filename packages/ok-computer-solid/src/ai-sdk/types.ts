import type { ChatTransport, UIDataTypes, UIMessage, UITools } from 'ai'

export type JsonRecord = Record<string, unknown>
export type MessageMetadata<M extends UIMessage> = M extends UIMessage<infer METADATA> ? METADATA : unknown
export type MessageData<M extends UIMessage> = M extends UIMessage<unknown, infer DATA> ? DATA : UIDataTypes
export type MessageTools<M extends UIMessage> = M extends UIMessage<unknown, UIDataTypes, infer TOOLS> ? TOOLS : UITools
export type MessagePart<M extends UIMessage> = M['parts'][number]

export type StreamTextOptions = {
	id?: string
	delayMs?: number
	mode?: 'stream' | 'instant'
}
export type ToolOutputOptions = { preliminary?: boolean }
export type FilePayload = {
	mediaType: string
	filename?: string
	url: string
	providerMetadata?: JsonRecord
}
export type ReasoningFilePayload = FilePayload
export type SourceUrlPayload = {
	sourceId: string
	url: string
	title?: string
	providerMetadata?: JsonRecord
}
export type SourceDocumentPayload = {
	sourceId: string
	mediaType: string
	title: string
	filename?: string
	providerMetadata?: JsonRecord
}
export type CustomKind = `${string}.${string}`

/** A `data-<name>` part. A repeated `id` replaces the earlier part, `transient` parts stream but never persist. */
export type DataEventInput<DATA extends UIDataTypes> = {
	[NAME in keyof DATA & string]: { type: `data-${NAME}`; id?: string; data: DATA[NAME]; transient?: boolean }
}[keyof DATA & string]

export type ToolWriterOptions<TOOLS extends UITools, NAME extends keyof TOOLS> = {
	toolCallId?: string
	title?: string
	toolMetadata?: JsonRecord
	providerExecuted?: boolean
	input?: TOOLS[NAME]['input']
	output?: TOOLS[NAME]['output']
	errorText?: string
	/** Script a `dynamic-tool` part instead of a typed `tool-<name>` part. */
	dynamic?: boolean
	/** Pause the turn for the user's decision. `output` or `errorText` then streams only after approval. */
	needsApproval?: boolean
	approvalId?: string
}

/** A human in the loop tool call, as a continuation turn sees it. */
export type PendingToolCall<TOOLS extends UITools> = {
	[NAME in keyof TOOLS & string]: {
		name: NAME
		toolCallId: string
		input: TOOLS[NAME]['input']
		output: TOOLS[NAME]['output'] | undefined
		approved?: boolean
		denied?: boolean
	}
}[keyof TOOLS & string]

export type ToolHandle<OUTPUT> = {
	sleep(delayMs: number): ToolHandle<OUTPUT>
	output(output: OUTPUT, options?: ToolOutputOptions): ToolHandle<OUTPUT>
	error(errorText?: string): ToolHandle<OUTPUT>
	denied(): ToolHandle<OUTPUT>
}

export type EventWriter<DATA extends UIDataTypes, TOOLS extends UITools> = {
	text(text?: string, options?: StreamTextOptions): EventWriter<DATA, TOOLS>
	reasoning(text?: string, options?: StreamTextOptions): EventWriter<DATA, TOOLS>
	sleep(delayMs: number): EventWriter<DATA, TOOLS>
	data(part: DataEventInput<DATA>): EventWriter<DATA, TOOLS>
	error(errorText?: string): EventWriter<DATA, TOOLS>
	tool<NAME extends keyof TOOLS & string>(
		name: NAME,
		options?: ToolWriterOptions<TOOLS, NAME>,
	): ToolHandle<TOOLS[NAME]['output']>
	sourceUrl(overrides?: Partial<SourceUrlPayload>): EventWriter<DATA, TOOLS>
	sourceDocument(overrides?: Partial<SourceDocumentPayload>): EventWriter<DATA, TOOLS>
	file(overrides?: Partial<FilePayload>): EventWriter<DATA, TOOLS>
	reasoningFile(overrides?: Partial<ReasoningFilePayload>): EventWriter<DATA, TOOLS>
	custom(kind?: CustomKind): EventWriter<DATA, TOOLS>
	stepStart(): EventWriter<DATA, TOOLS>
}
export type MessageWriter<M extends UIMessage> = EventWriter<MessageData<M>, MessageTools<M>>

/** Continuation turns also get the live transcript and the resolved tool calls. */
export type AssistantTurnContext<M extends UIMessage> = {
	writer: MessageWriter<M>
	messages?: M[]
	toolCall?: PendingToolCall<MessageTools<M>>
	toolCalls?: Array<PendingToolCall<MessageTools<M>>>
}
export type AssistantInput<M extends UIMessage> =
	| string
	| Array<MessagePart<M>>
	| ((context: AssistantTurnContext<M>) => void)

export type ChatFallback<M extends UIMessage> =
	| string
	| Array<MessagePart<M>>
	| ((context: { writer: MessageWriter<M>; messages: M[] }) => void)

export type ChatTransportOptions<M extends UIMessage> = {
	/** Delay between text and reasoning deltas. Defaults to 50, `0` or `undefined` streams without delays. */
	delayMs?: number
	/** The reply when no scripted assistant turn remains. Without it the transport throws. */
	fallback?: ChatFallback<M>
}

export type CreateChatOptions<M extends UIMessage = UIMessage> = {
	messages?: M[]
	messageIdPrefix?: string
	toolCallIdPrefix?: string
	sourceIdPrefix?: string
	approvalIdPrefix?: string
	/** The clock for the default `createdAt` metadata. */
	now?: Date | string
}
export type ChatUserOptions<METADATA> = {
	id?: string
	metadata?: METADATA
	files?: Array<FilePayload & { type?: 'file' }>
}
export type ChatAssistantOptions<METADATA> = { id?: string; metadata?: METADATA }

/** A scripted conversation: chain turns, then read them back or stream them through an AI SDK transport. */
export type AiSdkChat<M extends UIMessage = UIMessage> = {
	user(text?: string, options?: ChatUserOptions<MessageMetadata<M>>): AiSdkChat<M>
	/**
	 * A string streams as one text part, a parts array streams instantly, a callback writes the parts.
	 * A callback after a paused turn is a continuation: it runs when the follow-up request arrives.
	 */
	assistant(input?: AssistantInput<M>, options?: ChatAssistantOptions<MessageMetadata<M>>): AiSdkChat<M>
	/** An assistant turn that streams only an error. */
	error(errorText?: string): AiSdkChat<M>
	/** Delays the stream of the next turn. */
	sleep(delayMs: number): AiSdkChat<M>
	/** Clones of the first `count` messages. Stops before the first continuation turn. */
	get(count?: number): M[]
	/** The next scripted user message after the transcript, or `null`. */
	next(messages: readonly M[]): M | null
	transport(options?: ChatTransportOptions<M>): ChatTransport<M>
}
