import { createSignal } from 'solid-js'

export type ValidatedState<T> = { value: T; valid: boolean; lastValidValue: T | undefined }

export function createValidatedState<T>(initial: T, validate: (value: T) => boolean, initialValidationState?: boolean) {
	const valid = validate(initial)
	const [state, setState] = createSignal<ValidatedState<T>>({
		value: initial,
		valid: initialValidationState ?? valid,
		lastValidValue: valid ? initial : undefined,
	})
	const set = (value: T) => {
		const valid = validate(value)
		setState(previous => ({ value, valid, lastValidValue: valid ? value : previous.lastValidValue }))
	}
	return [state, set] as const
}
