type Point = { x: number; y: number }

// Where the pointer sits when it is not over the canvas, far enough to pull nothing.
const FAR: Point = { x: -1e5, y: -1e5 }

// How fast the smoothed pointer catches up with the real one, per second.
const EASE_PER_SECOND = 12

// Distance in device pixels under which the smoothed pointer counts as arrived.
const ARRIVED = 0.5

// Longest step the easing integrates, so a stalled frame does not make the pointer jump.
const MAX_STEP_SECONDS = 0.1

type PointerTracker = {
	/** The smoothed pointer in device pixels from the canvas top left, or `FAR` when it is away. */
	readonly read: (seconds: number) => Point
	/** True while the pointer is over the canvas or the smoothed one is still moving. */
	readonly active: () => boolean
	readonly dispose: () => void
}

/**
 * Follows the pointer over `canvas` through `window`, so the canvas can sit behind content.
 * `wake` runs when the pointer enters or leaves the canvas and on each move over it.
 * With `hold`, the pointer stays at the last place it was over the canvas instead of going away.
 */
const trackPointer = (canvas: HTMLCanvasElement, wake: () => void, hold = false): PointerTracker => {
	let target: Point | null = null
	let last: Point | null = null
	let smoothed: Point | null = null

	const goal = (): Point | null => (hold ? last : target)

	const onMove = (event: PointerEvent): void => {
		const rect = canvas.getBoundingClientRect()
		const inside =
			event.clientX >= rect.left &&
			event.clientX <= rect.right &&
			event.clientY >= rect.top &&
			event.clientY <= rect.bottom
		if (!inside) return onLeave()
		target = {
			x: ((event.clientX - rect.left) * canvas.width) / rect.width,
			y: ((event.clientY - rect.top) * canvas.height) / rect.height,
		}
		last = target
		wake()
	}

	const onLeave = (): void => {
		if (!target) return
		target = null
		wake()
	}

	window.addEventListener('pointermove', onMove, { passive: true })
	document.documentElement.addEventListener('pointerleave', onLeave)

	return {
		read: seconds => {
			const to = goal()
			if (!to) {
				smoothed = null
				return FAR
			}
			if (!smoothed) {
				smoothed = to
				return smoothed
			}
			const ease = 1 - Math.exp(-EASE_PER_SECOND * Math.min(MAX_STEP_SECONDS, seconds))
			smoothed = { x: smoothed.x + (to.x - smoothed.x) * ease, y: smoothed.y + (to.y - smoothed.y) * ease }
			return smoothed
		},
		active: () => {
			if (target) return true
			const to = goal()
			if (!to) return smoothed !== null
			return !smoothed || Math.hypot(to.x - smoothed.x, to.y - smoothed.y) > ARRIVED
		},
		dispose: () => {
			window.removeEventListener('pointermove', onMove)
			document.documentElement.removeEventListener('pointerleave', onLeave)
		},
	}
}

export { trackPointer }

export type { PointerTracker }
