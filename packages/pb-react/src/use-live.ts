import { type RefObject, useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react'
import { createCell } from './cell'
import { idle, type Skippable } from './status'

type Handle = { readonly dispose: () => void }

type Live<TState, THandle> = {
	readonly state: Skippable<TState>
	readonly handle: RefObject<THandle | undefined>
}

const useLive = <TState, THandle extends Handle>(
	open: (onChange: (state: TState) => void) => THandle,
	source: unknown,
	key: string,
	skip: boolean,
): Live<TState, THandle> => {
	const [cell] = useState(() => createCell<Skippable<TState>>(idle))
	const handle = useRef<THandle | undefined>(undefined)
	const openLatest = useEffectEvent(open)

	useEffect(() => {
		if (skip) {
			cell.set(idle)
			return
		}

		const opened = openLatest(cell.set)
		handle.current = opened

		return () => {
			opened.dispose()
			handle.current = undefined
		}
	}, [cell, source, key, skip])

	return { state: useSyncExternalStore(cell.subscribe, cell.get, cell.get), handle }
}

export { useLive }
