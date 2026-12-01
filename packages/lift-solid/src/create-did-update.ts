import { createEffect, type Accessor } from 'solid-js'

export function createDidUpdate<T>(source: Accessor<T>, effect: (value: T) => void | (() => void)): void {
	createEffect(source, effect, { defer: true })
}
