import { createMemo, createSignal, untrack, type Accessor } from 'solid-js'

type ControllableOptions<T> = {
	value: Accessor<T | undefined>
	defaultValue: Accessor<T>
	onChange?: (value: T) => void
	equals?: (previous: T, next: T) => boolean
}

type Controllable<T> = readonly [Accessor<T>, (next: T | ((previous: T) => T)) => void]

const createControllable = <T>(options: ControllableOptions<T>): Controllable<T> => {
	const [internal, setInternal] = createSignal(() => {
		const value = untrack(options.defaultValue)
		return { previous: value, value }
	})
	const value = createMemo(() => {
		const controlled = options.value()
		return controlled === undefined ? internal().value : controlled
	})
	const set = (next: T | ((previous: T) => T)) => {
		const resolve = (previous: T): T => (typeof next === 'function' ? (next as (previous: T) => T)(previous) : next)
		const equals = options.equals ?? Object.is
		const controlled = options.value()
		const change =
			controlled === undefined
				? setInternal(current => {
						const value = resolve(current.value)
						return { previous: current.value, value: equals(current.value, value) ? current.value : value }
					})
				: { previous: controlled, value: resolve(controlled) }
		if (!equals(change.previous, change.value)) options.onChange?.(change.value)
	}
	return [value, set]
}

export { createControllable }
export type { Controllable, ControllableOptions }
