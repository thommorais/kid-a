import { createSignal, createEffect, onSettled } from 'solid-js'

type MousePosition = Readonly<{
	x: number
	y: number
}>

type MousePositionOptions = {
	/** Receive changed coordinates once per animation frame. */
	onChange?: (position: MousePosition) => void
	/** Set to false for callback-driven animation without signal updates. */
	reactive?: boolean
}

type MouseOptions = MousePositionOptions & {
	resetOnExit?: boolean
}

const ORIGIN: MousePosition = Object.freeze({ x: 0, y: 0 })

/** Retains the latest event and reads geometry only when its frame runs. */
const trackMouse = (
	target: HTMLElement | Window,
	read: (event: MouseEvent) => MousePosition,
	publish: (position: MousePosition) => void,
	resetOnExit = false,
) => {
	let frame: number | null = null
	let latest: MouseEvent | null = null
	const cancel = () => {
		if (frame !== null) cancelAnimationFrame(frame)
		frame = null
		latest = null
	}
	const move = (event: Event) => {
		latest = event as MouseEvent
		if (frame !== null) return
		frame = requestAnimationFrame(() => {
			frame = null
			if (latest) publish(read(latest))
			latest = null
		})
	}
	const reset = () => {
		cancel()
		publish(ORIGIN)
	}
	target.addEventListener('mousemove', move)
	if (resetOnExit) target.addEventListener('mouseleave', reset)
	return () => {
		cancel()
		target.removeEventListener('mousemove', move)
		target.removeEventListener('mouseleave', reset)
	}
}

function createPosition(options: MousePositionOptions) {
	const [position, setPosition] = createSignal(ORIGIN)
	let last = ORIGIN
	createEffect(
		() => options.reactive !== false,
		enabled => {
			if (enabled) setPosition(last)
		},
	)
	const publish = (next: MousePosition) => {
		if (last.x === next.x && last.y === next.y) return
		last = Object.freeze(next)
		if (options.reactive !== false) setPosition(next)
		options.onChange?.(next)
	}
	return { position, publish }
}

export function createMouse<T extends HTMLElement = HTMLElement>(options: MouseOptions = {}) {
	const { position, publish } = createPosition(options)
	const [node, ref] = createSignal<T | null>(null)
	createEffect(
		() => ({ node: node(), reset: options.resetOnExit }),
		({ node, reset }) => {
			if (!node) return
			return trackMouse(
				node,
				event => {
					const rect = node.getBoundingClientRect()
					return {
						x: Math.max(0, Math.round(event.clientX - rect.left)),
						y: Math.max(0, Math.round(event.clientY - rect.top)),
					}
				},
				publish,
				reset,
			)
		},
	)
	return { ref, position }
}

export function createMousePosition(options: MousePositionOptions = {}) {
	const { position, publish } = createPosition(options)
	onSettled(() => trackMouse(window, event => ({ x: event.clientX, y: event.clientY }), publish))
	return position
}
export type { MouseOptions, MousePosition, MousePositionOptions }
