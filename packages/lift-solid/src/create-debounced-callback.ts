import { createDebounced, type DebounceConfig } from '@journ/fitter-happier/debounce'
import { onCleanup } from 'solid-js'

export type DebouncedCallbackOptions = DebounceConfig & { flushOnDispose?: boolean }

export function createDebouncedCallback<A extends unknown[]>(
	callback: (...args: A) => void,
	options: number | DebouncedCallbackOptions,
) {
	const config = typeof options === 'number' ? { delay: options } : options
	const debounced = createDebounced(callback, config)
	onCleanup(() => {
		if (config.flushOnDispose) debounced.flush()
		debounced.cancel()
	})
	return debounced
}
