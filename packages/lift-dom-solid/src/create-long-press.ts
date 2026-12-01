import { onCleanup, type Accessor } from 'solid-js'

export function createLongPress(onLongPress: () => void, disabled: boolean | Accessor<boolean> = false) {
	let timer: ReturnType<typeof setTimeout> | undefined
	let origin: { x: number; y: number } | undefined
	const cancel = () => {
		clearTimeout(timer)
		origin = undefined
	}
	onCleanup(cancel)
	return {
		onPointerDown(event: PointerEvent) {
			cancel()
			if (typeof disabled === 'function' ? disabled() : disabled) return
			origin = { x: event.clientX, y: event.clientY }
			timer = setTimeout(onLongPress, 500)
		},
		onPointerMove(event: PointerEvent) {
			if (origin && (Math.abs(origin.x - event.clientX) > 10 || Math.abs(origin.y - event.clientY) > 10)) cancel()
		},
		onPointerUp: cancel,
		onPointerCancel: cancel,
		onContextMenu: (event: Event) => event.preventDefault(),
	}
}
