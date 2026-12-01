import { createSignal, untrack } from 'solid-js'

export type UncontrolledOptions<T> = {
	value?: T
	defaultValue?: T
	finalValue?: T
	onChange?: (value: T, ...payload: unknown[]) => void
}

export function createUncontrolled<T>(options: UncontrolledOptions<T>) {
	const [local, setLocal] = createSignal(() =>
		untrack(() => (options.defaultValue === undefined ? options.finalValue : options.defaultValue)),
	)
	const controlled = () => options.value !== undefined
	const value = () => (controlled() ? options.value : local())
	const set = (next: T, ...payload: unknown[]) => {
		if (!controlled()) setLocal(() => next)
		options.onChange?.(next, ...payload)
	}
	return [value, set, controlled] as const
}
