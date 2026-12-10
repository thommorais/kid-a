import { createSignal } from 'solid-js'

export type DraftOptions<T> = {
	value: T
	format: (value: T) => string
	parse: (text: string) => T | undefined
	onCommit: (value: T) => void
}

export function createDraft<T>(options: DraftOptions<T>) {
	let pending: string | null = null
	const [draft, setDraft] = createSignal<string | null>(null)
	const edit = (text: string | null) => {
		pending = text
		setDraft(text)
	}
	const discard = () => edit(null)
	const commit = () => {
		const text = pending
		if (text === null) return
		const value = options.parse(text)
		if (value !== undefined) options.onCommit(value)
		discard()
	}
	return {
		text: () => draft() ?? options.format(options.value),
		edit: (text: string) => edit(text),
		discard,
		commit,
	}
}
