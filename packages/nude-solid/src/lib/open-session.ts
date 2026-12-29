import { createMemo, createSignal, untrack, type Accessor } from 'solid-js'

type Session = { open: boolean; count: number }

const createOpenSession = (open: Accessor<boolean>): Accessor<number> => {
	const session = createMemo<Session>(previous => {
		const next = open()
		const count = previous?.count ?? 0
		return { open: next, count: next && !previous?.open ? count + 1 : count }
	})
	return createMemo(() => session().count)
}

type SessionState<T> = readonly [Accessor<T>, (update: (current: T) => T) => void]

const createSessionState = <T>(session: Accessor<number>, initial: () => T): SessionState<T> => {
	const start = createMemo(() => {
		session()
		return { value: untrack(initial) }
	})
	const [stored, setStored] = createSignal<{ session: number; value: T } | null>(null)
	const current = (entry: { session: number; value: T } | null, key: number): T =>
		entry && entry.session === key ? entry.value : start().value

	const value = () => current(stored(), session())
	const update = (change: (current: T) => T) => {
		const key = session()
		setStored(entry => ({ session: key, value: change(current(entry, key)) }))
	}

	return [value, update]
}

export { createOpenSession, createSessionState }
export type { SessionState }
