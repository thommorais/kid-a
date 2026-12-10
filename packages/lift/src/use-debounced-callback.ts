import { createDebounced } from '@journ/fitter-happier/debounce'
import type { ANY } from './lib/types'
import { useEffect, useMemo } from 'react'
import { useCallbackRef } from './use-callback-ref'

type UseDebouncedCallbackOptions = {
	delay: number
	flushOnUnmount?: boolean
	leading?: boolean
	maxWait?: number
}

type UseDebouncedCallbackReturnValue<T extends (...args: ANY[]) => ANY> = ((...args: Parameters<T>) => void) & {
	flush: () => void
	cancel: () => void
	isPending: () => boolean
}

const useDebouncedCallback = <T extends (...args: ANY[]) => ANY>(
	callback: T,
	options: number | UseDebouncedCallbackOptions,
): UseDebouncedCallbackReturnValue<T> => {
	const config: UseDebouncedCallbackOptions = typeof options === 'number' ? { delay: options } : options
	const { delay, flushOnUnmount = false, leading = false, maxWait } = config

	const handleCallback = useCallbackRef(callback)

	const debounced = useMemo(
		() => createDebounced<Parameters<T>>(handleCallback, { delay, leading, maxWait }),
		[handleCallback, delay, leading, maxWait],
	)

	useEffect(
		() => () => {
			if (flushOnUnmount) {
				debounced.flush()
			} else {
				debounced.cancel()
			}
		},
		[debounced, flushOnUnmount],
	)

	return debounced
}

export { useDebouncedCallback }

export type { UseDebouncedCallbackOptions, UseDebouncedCallbackReturnValue }
