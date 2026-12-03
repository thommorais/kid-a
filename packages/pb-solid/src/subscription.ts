import type { LiveListQuery } from '@journ/pb/live-list'
import { createEffect, createMemo, createSignal, type Accessor } from 'solid-js'
import { idle, type Skippable } from './status'

type Source<T> = T | Accessor<T>
type Key = readonly unknown[]
type Disposable = { readonly dispose: () => void }

type Subscription<TState, THandle> = {
	readonly state: Accessor<Skippable<TState>>
	readonly handle: () => THandle | undefined
}

function read<T extends object | string>(source: Source<T>): T {
	return typeof source === 'function' ? (source as Accessor<T>)() : source
}

function listKey<TEntity>({ filter, sort, page, perPage, retry }: LiveListQuery<TEntity>): Key {
	return [filter?.expr, JSON.stringify(filter?.params), sort, page, perPage, retry?.retries, retry?.delay]
}

const sameKey = (a: Key, b: Key): boolean => a.length === b.length && a.every((part, at) => Object.is(part, b[at]))

/**
 * Opens `open(input)` for each new input and disposes the previous handle.
 * A `null` input means skipped. Inputs with the same key keep the open handle.
 */
function createSubscription<TInput, TState extends object, THandle extends Disposable>(
	input: Accessor<TInput | null>,
	keyOf: (input: TInput) => Key,
	open: (input: TInput, publish: (state: TState) => void) => THandle,
): Subscription<TState, THandle> {
	const [state, setState] = createSignal<Skippable<TState>>(idle)
	const request = createMemo(input, {
		equals: (a, b) => a === b || (a !== null && b !== null && sameKey(keyOf(a), keyOf(b))),
	})
	let current: THandle | undefined

	createEffect(request, next => {
		if (next === null) {
			setState(idle)
			return
		}
		const handle = open(next, value => setState(() => value))
		current = handle
		return () => {
			current = undefined
			handle.dispose()
		}
	})

	return { state, handle: () => current }
}

export { createSubscription, listKey, read }
export type { Source, Subscription }
