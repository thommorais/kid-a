type Cell<TValue> = {
	readonly get: () => TValue
	readonly set: (value: TValue) => void
	readonly subscribe: (listener: () => void) => () => void
}

const createCell = <TValue>(initial: TValue): Cell<TValue> => {
	let value = initial
	const listeners = new Set<() => void>()

	return {
		get: () => value,
		set: next => {
			if (Object.is(next, value)) return

			value = next
			for (const listener of listeners) listener()
		},
		subscribe: listener => {
			listeners.add(listener)

			return () => {
				listeners.delete(listener)
			}
		},
	}
}

export { createCell }
export type { Cell }
