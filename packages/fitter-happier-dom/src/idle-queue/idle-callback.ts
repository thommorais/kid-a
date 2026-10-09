type IdleDeadline = {
	didTimeout: boolean
	timeRemaining: () => number
}

type IdleRequestCallback = (deadline: IdleDeadline) => void

type IdleRequestOptions = {
	timeout?: number
}

/** The budget the shim reports, matching the spec's frame allowance. */
const SHIM_BUDGET_MS = 50

const supportsRequestIdleCallback = () =>
	typeof globalThis.requestIdleCallback === 'function' && typeof globalThis.cancelIdleCallback === 'function'

const createIdleDeadline = (initTime: number): IdleDeadline => ({
	didTimeout: false,
	timeRemaining: () => Math.max(0, SHIM_BUDGET_MS - (Date.now() - initTime)),
})

const requestIdleCallbackShim = (callback: IdleRequestCallback): number => {
	const deadline = createIdleDeadline(Date.now())
	return setTimeout(() => callback(deadline), 0) as unknown as number
}

const cancelIdleCallbackShim = (handle: number): void => {
	clearTimeout(handle)
}

const rIC = (callback: IdleRequestCallback, options?: IdleRequestOptions): number =>
	supportsRequestIdleCallback()
		? globalThis.requestIdleCallback(callback as globalThis.IdleRequestCallback, options)
		: requestIdleCallbackShim(callback)

const cIC = (handle: number): void => {
	if (supportsRequestIdleCallback()) {
		globalThis.cancelIdleCallback(handle)
	} else {
		cancelIdleCallbackShim(handle)
	}
}

export { cIC, rIC }
export type { IdleDeadline, IdleRequestCallback, IdleRequestOptions }
