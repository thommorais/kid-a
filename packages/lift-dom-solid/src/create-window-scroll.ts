import { isServerSide } from './lib/env'
import { createSnapshot } from './lib/snapshot'
import type { Accessor } from 'solid-js'

type WindowScrollPosition = Readonly<{
	x: number
	y: number
}>

type WindowScrollTo = (position: Partial<WindowScrollPosition>) => void
type WindowScrollReturnValue = [Accessor<WindowScrollPosition>, WindowScrollTo]

const PASSIVE = { passive: true } as const

const listeners = new Set<() => void>()
const origin: WindowScrollPosition = Object.freeze({ x: 0, y: 0 })
let snapshot = origin

const getSnapshot = (): WindowScrollPosition => {
	const x = window.scrollX
	const y = window.scrollY
	if (snapshot.x !== x || snapshot.y !== y) snapshot = Object.freeze({ x, y })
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

const scrollTo: WindowScrollTo = ({ x, y }) => {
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

const createWindowScroll = (): WindowScrollReturnValue => {
	const position = createSnapshot(origin, getSnapshot, subscribe)

	return [position, scrollTo]
}

export { createWindowScroll }

export type { WindowScrollPosition, WindowScrollReturnValue, WindowScrollTo }
