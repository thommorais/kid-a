import { createEffect, type Accessor } from 'solid-js'

type WindowEventListener<K extends string> = (
	event: K extends keyof WindowEventMap ? WindowEventMap[K] : CustomEvent,
) => void

export function createWindowEvent<K extends string>(
	type: K | Accessor<K>,
	listener: WindowEventListener<K>,
	options?: boolean | AddEventListenerOptions,
) {
	createEffect(
		() => (typeof type === 'function' ? type() : type),
		name => {
			window.addEventListener(name, listener as EventListener, options)
			return () => window.removeEventListener(name, listener as EventListener, options)
		},
	)
}
