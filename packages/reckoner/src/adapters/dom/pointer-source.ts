import { easeToward, FAR, hasArrived, isInside, type Point, toDevicePixels } from '../../domain/pointer'
import type { PointerSource } from '../../ports'

const openPointer =
	(canvas: HTMLCanvasElement) =>
	(wake: () => void, hold: boolean): PointerSource => {
		let target: Point | null = null
		let last: Point | null = null
		let smoothed: Point | null = null

		const goal = (): Point | null => (hold ? last : target)

		const onLeave = (): void => {
			if (!target) return
			target = null
			wake()
		}

		const onMove = (event: PointerEvent): void => {
			const rect = canvas.getBoundingClientRect()
			const client = { x: event.clientX, y: event.clientY }
			if (!isInside(rect, client)) return onLeave()
			target = toDevicePixels(rect, canvas, client)
			last = target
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
				smoothed = smoothed ? easeToward(smoothed, to, seconds) : to
				return smoothed
			},
			active: () => {
				if (target) return true
				const to = goal()
				if (!to) return smoothed !== null
				return !smoothed || !hasArrived(smoothed, to)
			},
			dispose: () => {
				window.removeEventListener('pointermove', onMove)
				document.documentElement.removeEventListener('pointerleave', onLeave)
			},
		}
	}

export { openPointer }
