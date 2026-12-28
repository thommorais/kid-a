import { easeToward, FAR, hasArrived, isInside, type Point, toDevicePixels } from '../../domain/pointer'
import type { PointerMode } from '../../domain/shader'
import type { PointerSource } from '../../ports'

const openDrag = (canvas: HTMLCanvasElement, wake: () => void): PointerSource => {
	let drag: PointerEvent | null = null
	let offset: Point = { x: 0, y: 0 }

	const begin = (event: PointerEvent): void => {
		if (event.button === 0 && !drag) drag = event
	}
	const end = (): void => {
		drag = null
	}
	const release = (event: PointerEvent): void => {
		if (event.pointerId === drag?.pointerId) end()
	}
	const move = (event: PointerEvent): void => {
		if (!drag || event.pointerId !== drag.pointerId) return
		if (!(event.buttons & 1)) return end()
		const { width, height } = canvas.getBoundingClientRect()
		if (!width || !height) return
		offset = {
			x: offset.x + (event.clientX - drag.clientX) / width,
			y: Math.max(-0.5, Math.min(0.5, offset.y + (event.clientY - drag.clientY) / height)),
		}
		drag = event
		wake()
	}

	canvas.addEventListener('pointerdown', begin)
	window.addEventListener('pointermove', move, { passive: true })
	window.addEventListener('pointerup', release)
	window.addEventListener('pointercancel', release)
	window.addEventListener('blur', end)
	return {
		read: () => offset,
		active: () => drag !== null,
		dispose: () => {
			canvas.removeEventListener('pointerdown', begin)
			window.removeEventListener('pointermove', move)
			window.removeEventListener('pointerup', release)
			window.removeEventListener('pointercancel', release)
			window.removeEventListener('blur', end)
		},
	}
}

const openPointer =
	(canvas: HTMLCanvasElement) =>
	(wake: () => void, mode: PointerMode): PointerSource => {
		if (mode === 'drag') return openDrag(canvas, wake)

		let target: Point | null = null
		let last: Point | null = null
		let smoothed: Point | null = null

		const goal = (): Point | null => (mode === 'hold' ? last : target)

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
