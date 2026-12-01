import { debounce } from '@journ/fitter-happier/debounce'
import { createEffect, createSignal, untrack, type Accessor } from 'solid-js'

export function createDebouncedValue<T>(source: Accessor<T>, delay: number): Accessor<T> {
	const [value, setValue] = createSignal(() => untrack(source))
	createEffect(
		source,
		next => {
			const update = debounce(() => setValue(() => next), delay)
			update()
			return update.cancel
		},
		{ defer: true },
	)
	return value
}
