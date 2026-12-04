import { useSyncExternalStore } from 'react'
import { isApplePlatform, modifierNames, physicalKey } from './hotkey'

const emptyHeld: ReadonlySet<string> = new Set()
const modifiers = new Set(Object.values(modifierNames))

let held: ReadonlySet<string> = emptyHeld
const subscribers = new Set<() => void>()

const publish = (next: ReadonlySet<string>) => {
	held = next
	for (const notify of subscribers) notify()
}

const onKeyDown = (event: KeyboardEvent) => {
	if (event.repeat) return

	const key = physicalKey(event)
	if (!held.has(key)) publish(new Set([...held, key]))
}

const onKeyUp = (event: KeyboardEvent) => {
	const key = physicalKey(event)

	// macOS sends no keyup for other keys while Command is down, so releasing Command clears every key except the other modifiers.
	if (key === 'meta') {
		publish(new Set([...held].filter(name => name !== 'meta' && modifiers.has(name))))
		return
	}
	if (!held.has(key)) return

	const next = new Set(held)
	next.delete(key)
	publish(next)
}

const releaseAll = () => {
	if (held.size > 0) publish(emptyHeld)
}

const onVisibilityChange = () => {
	if (document.visibilityState === 'hidden') releaseAll()
}

const subscribeHeld = (notify: () => void) => {
	subscribers.add(notify)
	if (subscribers.size === 1) {
		window.addEventListener('keydown', onKeyDown, { passive: true })
		window.addEventListener('keyup', onKeyUp, { passive: true })
		window.addEventListener('blur', releaseAll)
		document.addEventListener('visibilitychange', onVisibilityChange)
	}

	return () => {
		subscribers.delete(notify)
		if (subscribers.size > 0) return

		window.removeEventListener('keydown', onKeyDown)
		window.removeEventListener('keyup', onKeyUp)
		window.removeEventListener('blur', releaseAll)
		document.removeEventListener('visibilitychange', onVisibilityChange)
		held = emptyHeld
	}
}

const subscribeNothing = () => () => {}
const getHeld = () => held
const getEmpty = () => emptyHeld

/** The keys held down right now, in chord names. Listens to the window only while `enabled`. */
const useHeldKeys = (enabled: boolean): ReadonlySet<string> =>
	useSyncExternalStore(enabled ? subscribeHeld : subscribeNothing, enabled ? getHeld : getEmpty, getEmpty)

/** True on Apple platforms. The server snapshot assumes Apple, so the first client render can differ. */
const useIsApple = (): boolean => useSyncExternalStore(subscribeNothing, isApplePlatform, () => true)

export { useHeldKeys, useIsApple }
