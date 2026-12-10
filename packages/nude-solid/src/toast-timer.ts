type ToastTimer = {
	resume: () => void
	pause: () => void
	restart: (duration: number) => void
	stop: () => void
}

const createToastTimer = (duration: number, onExpire: () => void): ToastTimer => {
	let remaining = duration
	let startedAt: number | undefined
	let handle: ReturnType<typeof setTimeout> | undefined

	const clear = () => {
		if (handle !== undefined) clearTimeout(handle)
		handle = undefined
	}

	const pause = () => {
		if (startedAt === undefined) return
		remaining -= Date.now() - startedAt
		startedAt = undefined
		clear()
	}

	const resume = () => {
		if (startedAt !== undefined || remaining === Number.POSITIVE_INFINITY) return
		startedAt = Date.now()
		handle = setTimeout(() => {
			startedAt = undefined
			handle = undefined
			onExpire()
		}, remaining)
	}

	const restart = (next: number) => {
		const running = startedAt !== undefined
		clear()
		startedAt = undefined
		remaining = next
		if (running) resume()
	}

	const stop = () => {
		clear()
		startedAt = undefined
	}

	return { resume, pause, restart, stop }
}

export { createToastTimer }
export type { ToastTimer }
