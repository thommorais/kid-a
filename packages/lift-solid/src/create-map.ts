import { createMemo, createSignal } from 'solid-js'

function readonlyView<K, V>(map: Map<K, V>): ReadonlyMap<K, V> {
	const view: ReadonlyMap<K, V> = {
		get size() {
			return map.size
		},
		get: key => map.get(key),
		has: key => map.has(key),
		keys: () => map.keys(),
		values: () => map.values(),
		entries: () => map.entries(),
		[Symbol.iterator]: () => map.entries(),
		forEach(callback, thisArg) {
			for (const [key, value] of map) callback.call(thisArg, value, key, view)
		},
	}
	return Object.freeze(view)
}

export function createMap<K, V>(entries?: Iterable<readonly [K, V]>) {
	const [map, update] = createSignal(new Map(entries))
	const snapshot = createMemo(() => readonlyView(map()))
	const actions = {
		set(key: K, value: V) {
			update(current => new Map(current).set(key, value))
		},
		delete(key: K) {
			let removed = false
			update(current => {
				if (!current.has(key)) return current
				const next = new Map(current)
				removed = next.delete(key)
				return next
			})
			return removed
		},
		clear() {
			update(current => (current.size === 0 ? current : new Map<K, V>()))
		},
	}
	return [snapshot, actions] as const
}
