import { createSignal, type Accessor } from 'solid-js'

export function createControllableState<T>(
	value: Accessor<T | null | undefined>,
	defaultValue: T | null,
	onChange?: (value: T) => void,
) {
	const [local, setLocal] = createSignal(() => defaultValue)
	const read = () => {
		const controlled = value()
		return controlled === undefined ? local() : controlled
	}
	const set = (next: T) => {
		if (value() === undefined) setLocal(() => next)
		onChange?.(next)
	}
	return [read, set] as const
}
