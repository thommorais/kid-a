import type { Accessor } from 'solid-js'

export function createCallbackRef<A extends unknown[], R>(read: Accessor<((...args: A) => R) | undefined>) {
	return (...args: A) => read()?.(...args)
}
