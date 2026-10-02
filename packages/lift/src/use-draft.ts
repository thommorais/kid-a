import { useState } from 'react'

export interface UseDraftOptions<T> {
	value: T
	format: (value: T) => string
	/** Return undefined to reject the text, which keeps the old value. */
	parse: (text: string) => T | undefined
	onCommit: (value: T) => void
}

export interface Draft {
	text: string
	edit: (text: string) => void
	discard: () => void
	commit: () => void
}

/**
 * Text that is typed freely and only turns into a value on commit. While not
 * editing it shows `format(value)`.
 */
export function useDraft<T>({ value, format, parse, onCommit }: UseDraftOptions<T>): Draft {
	const [draft, setDraft] = useState<string | null>(null)

	return {
		text: draft ?? format(value),
		edit: setDraft,
		discard: () => setDraft(null),
		commit: () => {
			const parsed = parse(draft ?? '')
			if (parsed !== undefined) onCommit(parsed)
			setDraft(null)
		},
	}
}
