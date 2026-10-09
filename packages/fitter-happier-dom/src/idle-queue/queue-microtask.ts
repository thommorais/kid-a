type Microtask = () => void

type Scheduler = (microtask: Microtask) => void

const rethrowAsync = (error: unknown) => {
	setTimeout(() => {
		throw error
	}, 0)
}

const viaNativeQueueMicrotask = (): Scheduler => microtask => {
	globalThis.queueMicrotask(() => {
		try {
			microtask()
		} catch (error) {
			rethrowAsync(error)
		}
	})
}

const viaPromise = (): Scheduler => microtask => {
	void Promise.resolve().then(() => {
		try {
			microtask()
		} catch (error) {
			rethrowAsync(error)
		}
	})
}

/** Last resort for engines predating both native scheduling paths. */
const viaMutationObserver = (): Scheduler => {
	let counter = 0
	let pending: Microtask[] = []

	const node = document.createTextNode('')

	const observer = new MutationObserver(() => {
		const tasks = pending
		pending = []

		for (const microtask of tasks) {
			try {
				microtask()
			} catch (error) {
				rethrowAsync(error)
			}
		}
	})

	observer.observe(node, { characterData: true })

	return microtask => {
		pending.push(microtask)
		node.data = String(++counter % 2)
	}
}

const FUNCTION = 'function' as const

const selectScheduler = (): Scheduler => {
	if (typeof globalThis.queueMicrotask === FUNCTION) {
		return viaNativeQueueMicrotask()
	}

	if (typeof Promise === FUNCTION) {
		return viaPromise()
	}

	return viaMutationObserver()
}

let scheduler: Scheduler | null = null

const queueMicrotask = (microtask: Microtask): void => {
	scheduler ??= selectScheduler()
	scheduler(microtask)
}

export { queueMicrotask }
export type { Microtask }
