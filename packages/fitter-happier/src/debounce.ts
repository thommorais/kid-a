type Debounced<Args extends unknown[]> = {
	(...args: Args): void
	cancel(): void
}

const debounce = <Args extends unknown[]>(fn: (...args: Args) => void, wait: number): Debounced<Args> => {
	let timer: ReturnType<typeof setTimeout> | undefined

	const debounced = (...args: Args): void => {
		clearTimeout(timer)
		timer = setTimeout(() => fn(...args), wait)
	}
	debounced.cancel = (): void => {
		clearTimeout(timer)
	}

	return debounced
}

export { debounce }

export type { Debounced }

export type DebounceConfig = { delay: number; leading?: boolean; maxWait?: number }
export type DebouncedCallback<A extends unknown[]> = Debounced<A> & { flush(): void; isPending(): boolean }

export const createDebounced = <A extends unknown[]>(
	run: (...args: A) => void,
	{ delay, leading, maxWait }: DebounceConfig,
): DebouncedCallback<A> => {
	let debounceTimer: ReturnType<typeof setTimeout> | undefined
	let maxWaitTimer: ReturnType<typeof setTimeout> | undefined
	let latestArgs: A | undefined
	let isFirstCall = true
	let pending = false

	const cancel = () => {
		clearTimeout(debounceTimer)
		clearTimeout(maxWaitTimer)
		debounceTimer = undefined
		maxWaitTimer = undefined
		latestArgs = undefined
		isFirstCall = true
		pending = false
	}

	const flush = () => {
		if (pending && debounceTimer !== undefined && latestArgs) {
			const args = latestArgs
			cancel()
			run(...args)
		}
	}

	const startMaxWait = () => {
		if (maxWait !== undefined && maxWaitTimer === undefined) {
			maxWaitTimer = setTimeout(flush, maxWait)
		}
	}

	const debounced = (...args: A) => {
		clearTimeout(debounceTimer)
		latestArgs = args

		const isLeadingCall = leading && isFirstCall
		isFirstCall = false

		if (isLeadingCall) {
			run(...args)
			debounceTimer = setTimeout(cancel, delay)
		} else {
			pending = true
			debounceTimer = setTimeout(leading ? cancel : flush, delay)
		}

		startMaxWait()
	}

	return Object.assign(debounced, { flush, cancel, isPending: () => pending })
}
