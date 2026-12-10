import { createSignal, onSettled } from 'solid-js'

/** Subscribe after hydration, then read in case the source changed during setup. */
export function createSnapshot<T>(initial: T, read: () => T, subscribe: (update: () => void) => () => void) {
	const [value, setValue] = createSignal(() => initial)
	onSettled(() => {
		const update = () => setValue(() => read())
		const unsubscribe = subscribe(update)
		update()
		return unsubscribe
	})
	return value
}
