import { useCallback, useEffect, useRef, useState, type RefCallback } from 'react'
import { useIsomorphicEffect } from './use-isomorphic-effect'

type UseMousePositionReturnValue = {
	x: number
	y: number
}

type UseMousePositionOptions = {
	/** Receive changed coordinates once per animation frame. */
	onChange?: (position: UseMousePositionReturnValue) => void
	/** Set to false for callback-driven animation without React updates. */
	reactive?: boolean
}

type UseMouseOptions = UseMousePositionOptions & {
	resetOnExit?: boolean
}

type UseMouseReturnValue<T extends HTMLElement = HTMLElement> = UseMousePositionReturnValue & {
	ref: RefCallback<T>
}

const ORIGIN = { x: 0, y: 0 }

/** Retains the latest event and reads geometry only when its frame runs. */
const trackMouse = (
	target: HTMLElement | Window,
	read: (event: MouseEvent) => UseMousePositionReturnValue,
	publish: (position: UseMousePositionReturnValue) => void,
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

const usePosition = ({ onChange, reactive = true }: UseMousePositionOptions) => {
	const [position, setPosition] = useState(ORIGIN)
	const last = useRef(ORIGIN)
	const options = useRef({ onChange, reactive })
	useIsomorphicEffect(() => {
		options.current = { onChange, reactive }
		if (reactive) setPosition(last.current)
	}, [onChange, reactive])
	const publish = useCallback((next: UseMousePositionReturnValue) => {
		if (last.current.x === next.x && last.current.y === next.y) return
		last.current = next
		if (options.current.reactive) setPosition(next)
		options.current.onChange?.(next)
	}, [])
	return { position, publish }
}

const useMouse = <T extends HTMLElement = HTMLElement>({
	resetOnExit = false,
	...options
}: UseMouseOptions = {}): UseMouseReturnValue<T> => {
	const { position, publish } = usePosition(options)
	const ref: RefCallback<T> = useCallback(
		node => {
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
				resetOnExit,
			)
		},
		[publish, resetOnExit],
	)
	return { ref, ...position }
}

const useMousePosition = (options: UseMousePositionOptions = {}): UseMousePositionReturnValue => {
	const { position, publish } = usePosition(options)
	useEffect(() => trackMouse(window, event => ({ x: event.clientX, y: event.clientY }), publish), [publish])
	return position
}

export { useMouse, useMousePosition }
export type { UseMouseOptions, UseMousePositionOptions, UseMousePositionReturnValue, UseMouseReturnValue }
