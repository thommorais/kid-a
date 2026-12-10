import { createEffect, type Accessor } from 'solid-js'

type EventMapOf<T> = T extends Window
	? WindowEventMap
	: T extends Document
		? DocumentEventMap
		: T extends MediaQueryList
			? MediaQueryListEventMap
			: T extends HTMLElement
				? HTMLElementEventMap
				: T extends Element
					? ElementEventMap
					: Record<string, Event>

type EventType<T> = keyof EventMapOf<T> & string

const makeEventListener = <T extends EventTarget, K extends EventType<T>>(
	target: T | undefined,
	type: K,
	handler: (event: EventMapOf<T>[K]) => void,
	options?: AddEventListenerOptions,
): (() => void) => {
	if (!target) return () => {}
	const listener = handler as EventListener
	target.addEventListener(type, listener, options)
	return () => target.removeEventListener(type, listener, options)
}

const createEventListener = <T extends EventTarget, K extends EventType<T>>(
	target: Accessor<T | undefined>,
	type: K,
	handler: (event: EventMapOf<T>[K]) => void,
	options?: AddEventListenerOptions,
): void => {
	createEffect(target, current => makeEventListener(current, type, handler, options))
}

export { createEventListener, makeEventListener }
export type { EventMapOf, EventType }
