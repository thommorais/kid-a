type EventHandler<E extends Event> = (event: E) => void

const composeEventHandlers =
	<E extends Event>(consumer: EventHandler<E> | undefined, internal: EventHandler<E>): EventHandler<E> =>
	event => {
		consumer?.(event)
		if (!event.defaultPrevented) internal(event)
	}

export { composeEventHandlers }
export type { EventHandler }
