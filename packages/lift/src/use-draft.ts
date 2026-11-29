import { useState } from 'react'

type UseDraftOptions<T> = {
	value: T
	format: (value: T) => string
	/** Return undefined to reject the text, which keeps the old value. */
	parse: (text: string) => T | undefined
	onCommit: (value: T) => void
}

type Draft = {
	text: string
	edit: (text: string) => void
	discard: () => void
	commit: () => void
}

/**
 * Text that is typed freely and only turns into a value on commit. While not
 * editing it shows `format(value)`.
 */
const useDraft = <T>({ value, format, parse, onCommit }: UseDraftOptions<T>): Draft => {
	const [draft, setDraft] = useState<string | null>(null)

	return {
		text: draft ?? format(value),
		edit: setDraft,
		discard: () => setDraft(null),
		commit: () => {
			if (draft === null) return
			const parsed = parse(draft)
			if (parsed !== undefined) onCommit(parsed)
			setDraft(null)
		},
	}
}

export { useDraft }

export type { Draft, UseDraftOptions }
