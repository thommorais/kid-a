import { AbstractChat, type ChatInit, type ChatState, type ChatStatus, type UIMessage } from 'ai'
import { createStore, getOwner, onCleanup, reconcile } from 'solid-js'

type View<M extends UIMessage> = { messages: M[]; status: ChatStatus; error: Error | undefined }

const clone = <T>(value: T): T => structuredClone(value)

/**
 * `AbstractChat` reads its state right after each write, but Solid reads change only after a flush.
 * So the plain fields answer the chat at once, and the store gives the UI the same values, reconciled by id.
 */
class SolidChatState<M extends UIMessage> implements ChatState<M> {
	#messages: M[]
	#status: ChatStatus = 'ready'
	#error: Error | undefined
	readonly view: View<M>
	readonly #update: (write: (draft: View<M>) => void) => void

	constructor(messages: M[]) {
		this.#messages = clone(messages)
		const [view, setView] = createStore<View<M>>({ messages: clone(messages), status: 'ready', error: undefined })
		this.view = view as View<M>
		this.#update = write => setView(draft => void write(draft as View<M>))
	}

	get status() {
		return this.#status
	}
	set status(status) {
		this.#status = status
		this.#update(draft => (draft.status = status))
	}
	get error() {
		return this.#error
	}
	set error(error) {
		this.#error = error
		this.#update(draft => (draft.error = error))
	}
	get messages() {
		return this.#messages
	}
	set messages(messages) {
		this.#messages = clone(messages)
		this.#update(draft => reconcile(clone(messages), 'id')(draft.messages))
	}

	pushMessage = (message: M) => {
		const copy = clone(message)
		this.#messages = [...this.#messages, copy]
		this.#update(draft => void draft.messages.push(clone(copy)))
	}
	popMessage = () => {
		this.#messages = this.#messages.slice(0, -1)
		this.#update(draft => void draft.messages.pop())
	}
	replaceMessage = (index: number, message: M) => {
		const copy = clone(message)
		this.#messages = this.#messages.map((item, at) => (at === index ? copy : item))
		this.#update(draft => reconcile(clone(copy), 'id')(draft.messages[index]!))
	}
	snapshot = <T>(value: T): T => clone(value)
}

class SolidChat<M extends UIMessage> extends AbstractChat<M> {
	readonly view: View<M>

	constructor({ messages = [], ...init }: ChatInit<M>) {
		const state = new SolidChatState(messages)
		super({ ...init, state })
		this.view = state.view
	}
}

const hasContent = (part: UIMessage['parts'][number]) =>
	part.type === 'text' || part.type === 'reasoning' ? part.text.length > 0 : part.type !== 'step-start'

/** The current step starts after the last `step-start`, so earlier steps do not count as an answer. */
const showsReply = (message: UIMessage | undefined) => {
	if (message?.role !== 'assistant') return false
	const step = message.parts.map(part => part.type).lastIndexOf('step-start')
	return message.parts.slice(step + 1).some(hasContent)
}

export type AiChat<M extends UIMessage = UIMessage> = Pick<
	AbstractChat<M>,
	'sendMessage' | 'regenerate' | 'stop' | 'resumeStream' | 'clearError' | 'addToolOutput' | 'addToolApprovalResponse'
> & {
	readonly id: string
	/** A store: reads inside JSX or effects track each message and part. */
	readonly messages: M[]
	readonly status: ChatStatus
	/** True while a reply is on its way and its current step has nothing to show yet. */
	readonly pending: boolean
	readonly error: Error | undefined
	setMessages(messages: M[] | ((messages: M[]) => M[])): void
}

/**
 * The Solid 2 counterpart of the AI SDK `useChat`. Takes the same `ChatInit` options.
 * Stops the stream when its owner is disposed.
 */
export const createAiChat = <M extends UIMessage = UIMessage>(init: ChatInit<M> = {}): AiChat<M> => {
	const chat = new SolidChat(init)
	if (getOwner()) onCleanup(() => void chat.stop())
	return {
		get id() {
			return chat.id
		},
		get messages() {
			return chat.view.messages
		},
		get status() {
			return chat.view.status
		},
		get pending() {
			if (chat.view.status === 'submitted') return true
			return chat.view.status === 'streaming' && !showsReply(chat.view.messages.at(-1))
		},
		get error() {
			return chat.view.error
		},
		setMessages: messages => {
			chat.messages = typeof messages === 'function' ? messages(chat.messages) : messages
		},
		sendMessage: chat.sendMessage,
		regenerate: chat.regenerate,
		stop: chat.stop,
		resumeStream: chat.resumeStream,
		clearError: chat.clearError,
		addToolOutput: chat.addToolOutput,
		addToolApprovalResponse: chat.addToolApprovalResponse,
	}
}
