import type { Unsubscribe } from '../../ports'

const watchResize =
	(canvas: HTMLCanvasElement) =>
	(listener: () => void): Unsubscribe => {
		const observer = new ResizeObserver(listener)
		observer.observe(canvas)
		return () => observer.disconnect()
	}

const watchVisibility =
	(canvas: HTMLCanvasElement) =>
	(listener: (visible: boolean) => void): Unsubscribe => {
		if (typeof IntersectionObserver === 'undefined') {
			listener(true)
			return () => undefined
		}
		const observer = new IntersectionObserver(([entry]) => listener(entry?.isIntersecting === true))
		observer.observe(canvas)
		return () => observer.disconnect()
	}

export { watchResize, watchVisibility }
