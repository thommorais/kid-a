import { createRoot, createSignal, flush } from 'solid-js'
import { afterEach, describe, expect, it } from 'vitest'
import { createOpenSession, createSessionState } from './open-session.js'

let disposers: (() => void)[] = []

const scoped = <T>(setup: () => T): T =>
	createRoot(dispose => {
		disposers.push(dispose)
		return setup()
	})

afterEach(() => {
	for (const dispose of disposers) dispose()
	disposers = []
})

describe('createOpenSession', () => {
	it('counts each opening and ignores closings', () => {
		const [open, setOpen] = createSignal(false)
		const session = scoped(() => createOpenSession(open))
		const seen: number[] = [session()]
		for (const next of [true, false, true, true, false, true]) {
			setOpen(next)
			flush()
			seen.push(session())
		}
		expect(seen).toEqual([0, 1, 1, 2, 2, 2, 3])
	})

	it('starts at one when already open', () => {
		const session = scoped(() => createOpenSession(() => true))
		expect(session()).toBe(1)
	})
})

describe('createSessionState', () => {
	it('keeps updates within a session and starts over in the next one', () => {
		const [session, setSession] = createSignal(1)
		const [start, setStart] = createSignal(10)
		const [value, update] = scoped(() => createSessionState(session, () => start()))

		expect(value()).toBe(10)
		update(current => current + 1)
		flush()
		expect(value()).toBe(11)

		setStart(20)
		flush()
		expect(value()).toBe(11)

		setSession(2)
		flush()
		expect(value()).toBe(20)
	})

	it('applies two updates from the same tick in order', () => {
		const [value, update] = scoped(() =>
			createSessionState(
				() => 0,
				() => 1,
			),
		)
		update(current => current + 1)
		update(current => current * 10)
		flush()
		expect(value()).toBe(20)
	})
})
