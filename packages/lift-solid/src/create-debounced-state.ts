import { createSignal, onCleanup } from 'solid-js'

export function createDebouncedState<T>(initial: T, wait: number, options: { leading?: boolean } = {}) {
	const [value, setValue] = createSignal(() => initial)
	let timer: ReturnType<typeof setTimeout> | undefined
	onCleanup(() => clearTimeout(timer))
	const set = (next: T | ((previous: T) => T)) => {
		const apply = () =>
			setValue(previous => (typeof next === 'function' ? (next as (previous: T) => T)(previous) : next))
		const leading = options.leading && timer === undefined
		clearTimeout(timer)
		if (leading) apply()
		timer = setTimeout(() => {
			timer = undefined
			if (!leading) apply()
		}, wait)
	}
	return [value, set] as const
}
