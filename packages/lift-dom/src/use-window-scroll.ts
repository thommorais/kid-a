import { isServerSide } from './lib/env'
import { useSyncExternalStore } from 'react'

type UseWindowScrollPosition = {
	x: number
	y: number
}

type UseWindowScrollTo = (position: Partial<UseWindowScrollPosition>) => void
type UseWindowScrollReturnValue = [UseWindowScrollPosition, UseWindowScrollTo]

const PASSIVE = { passive: true } as const

const listeners = new Set<() => void>()
const origin: UseWindowScrollPosition = { x: 0, y: 0 }
let snapshot = origin

const getSnapshot = (): UseWindowScrollPosition => {
	const x = window.scrollX
	const y = window.scrollY
	if (snapshot.x !== x || snapshot.y !== y) snapshot = { x, y }
	return snapshot
}

const notify = () => {
	getSnapshot()
	for (const listener of listeners) listener()
}

const subscribe = (callback: () => void) => {
	listeners.add(callback)
	if (listeners.size === 1) {
		window.addEventListener('scroll', notify, PASSIVE)
		window.addEventListener('resize', notify, PASSIVE)
	}
	return () => {
		listeners.delete(callback)
		if (listeners.size === 0) {
			window.removeEventListener('scroll', notify)
			window.removeEventListener('resize', notify)
		}
	}
}

const getServerSnapshot = () => origin

const scrollTo: UseWindowScrollTo = ({ x, y }) => {
	if (isServerSide()) {
		return
	}

	const scrollOptions: ScrollToOptions = { behavior: 'smooth' }

	if (typeof x === 'number') {
		scrollOptions.left = x
	}

	if (typeof y === 'number') {
		scrollOptions.top = y
	}

	window.scrollTo(scrollOptions)
}

const useWindowScroll = (): UseWindowScrollReturnValue => {
	const position = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

	return [position, scrollTo]
}

export { useWindowScroll }

export type { UseWindowScrollPosition, UseWindowScrollReturnValue, UseWindowScrollTo }
