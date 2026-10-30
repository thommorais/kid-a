import { afterEach, describe, expect, it, vi } from 'vitest'
import { collection, createLive } from './live'
import { Status } from './live-list'
import {
	type LivePresenceOptions,
	type LivePresenceState,
	livePresence,
	present,
	type Visibility,
} from './live-presence'
import { createFakeClient } from './test/fake-client'

type Seen = { readonly id: string; readonly title: string; readonly updated?: string }

type Member = { readonly id: string; readonly seenAt: Date }

type Fake = ReturnType<typeof createFakeClient>

const tick = async () => {
	for (let hop = 0; hop < 10; hop += 1) await Promise.resolve()
}

const answer = async (fake: Fake, rows: readonly Seen[]) => {
	await tick()

	while (fake.pending().length > 0) {
		for (const read of fake.pending()) read.resolve(rows)
		await tick()
	}
}

const fakeVisibility = (initially = true) => {
	let visible = initially
	const changes = new Set<(visible: boolean) => void>()
	const leaves = new Set<() => void>()

	const visibility: Visibility = {
		visible: () => visible,
		onChange: listener => {
			changes.add(listener)
			return () => changes.delete(listener)
		},
		onLeave: listener => {
			leaves.add(listener)
			return () => leaves.delete(listener)
		},
	}

	return {
		visibility,
		hide: () => {
			visible = false
			for (const listener of changes) listener(false)
		},
		show: () => {
			visible = true
			for (const listener of changes) listener(true)
		},
		leave: () => {
			for (const listener of leaves) listener()
		},
		listeners: () => changes.size + leaves.size,
	}
}

const disposers: (() => void)[] = []

const open = (fake: Fake, options: Partial<LivePresenceOptions> = {}) => {
	const room = collection(createLive(fake.client), 'presence', {
		map: (row: Seen): Member => ({ id: row.id, seenAt: new Date(row.title) }),
	})
	const beat = vi.fn(async () => {})
	const leave = vi.fn()
	const states: LivePresenceState<Member>[] = []
	const presence = livePresence(room, {}, { beat, leave, every: 1000, staleAfter: 3000, ...options }, state =>
		states.push(state),
	)
	disposers.push(presence.dispose)

	return { presence, beat, leave, states, latest: () => states.at(-1) }
}

afterEach(() => {
	for (const dispose of disposers.splice(0)) dispose()
	vi.useRealTimers()
})

describe('present', () => {
	it('keeps the entries seen within the stale window and counts them', () => {
		const now = new Date('2024-01-01T00:00:10Z')
		const state = {
			status: Status.Ready,
			items: [
				{ id: 'a', seenAt: new Date('2024-01-01T00:00:09Z') },
				{ id: 'b', seenAt: new Date('2024-01-01T00:00:01Z') },
			],
			page: 1,
			perPage: 30,
			totalItems: 2,
			totalPages: 1,
		}

		expect(present(state, now, 5000)).toEqual({ ...state, items: [state.items[0]], totalItems: 1 })
	})

	it('passes other states through', () => {
		expect(present({ status: Status.Loading }, new Date(), 5000)).toEqual({ status: Status.Loading })
	})
})

describe('livePresence', () => {
	it('beats at once and on every interval while visible', async () => {
		vi.useFakeTimers()
		const { beat } = open(createFakeClient(), { visibility: fakeVisibility().visibility })

		expect(beat).toHaveBeenCalledOnce()

		await vi.advanceTimersByTimeAsync(2000)

		expect(beat).toHaveBeenCalledTimes(3)
	})

	it('does not beat while hidden', async () => {
		vi.useFakeTimers()
		const { beat } = open(createFakeClient(), { visibility: fakeVisibility(false).visibility })

		await vi.advanceTimersByTimeAsync(2000)

		expect(beat).not.toHaveBeenCalled()
	})

	it('leaves when the page is hidden and beats when it shows again', () => {
		const page = fakeVisibility()
		const { beat, leave } = open(createFakeClient(), { visibility: page.visibility })

		page.hide()
		expect(leave).toHaveBeenCalledOnce()

		page.show()
		expect(beat).toHaveBeenCalledTimes(2)
	})

	it('leaves when the page is left', () => {
		const page = fakeVisibility()
		const { leave } = open(createFakeClient(), { visibility: page.visibility })

		page.leave()

		expect(leave).toHaveBeenCalledOnce()
	})

	it('ignores a failed beat', async () => {
		const failing = vi.fn(async () => {
			throw new Error('offline')
		})

		open(createFakeClient(), { beat: failing })
		await tick()

		expect(failing).toHaveBeenCalledOnce()
	})

	it('reports only the members seen within the stale window', async () => {
		vi.useFakeTimers({ now: new Date('2024-01-01T00:00:10Z') })
		const fake = createFakeClient()
		const { latest } = open(fake)

		await answer(fake, [
			{ id: 'a', title: '2024-01-01T00:00:09Z', updated: '1' },
			{ id: 'b', title: '2024-01-01T00:00:01Z', updated: '1' },
		])

		expect(latest()).toMatchObject({ status: Status.Ready, items: [{ id: 'a' }], totalItems: 1 })
	})

	it('drops a member once it goes stale, without a read', async () => {
		vi.useFakeTimers({ now: new Date('2024-01-01T00:00:10Z') })
		const fake = createFakeClient()
		const { latest } = open(fake)
		await answer(fake, [{ id: 'a', title: '2024-01-01T00:00:09Z', updated: '1' }])
		const reads = fake.reads.length

		await vi.advanceTimersByTimeAsync(3000)

		expect(latest()).toMatchObject({ items: [], totalItems: 0 })
		expect(fake.reads).toHaveLength(reads)
	})

	it('does not report a tick that changed nothing', async () => {
		vi.useFakeTimers({ now: new Date('2024-01-01T00:00:10Z') })
		const fake = createFakeClient()
		const { states } = open(fake)
		await answer(fake, [{ id: 'a', title: '2024-01-01T00:00:10Z', updated: '1' }])
		const reported = states.length

		await vi.advanceTimersByTimeAsync(1000)

		expect(states).toHaveLength(reported)
	})

	it('leaves, stops beating and stops listening when disposed', async () => {
		vi.useFakeTimers()
		const page = fakeVisibility()
		const fake = createFakeClient()
		const { presence, beat, leave } = open(fake, { visibility: page.visibility })
		await tick()

		presence.dispose()
		await vi.advanceTimersByTimeAsync(5000)

		expect(leave).toHaveBeenCalledOnce()
		expect(beat).toHaveBeenCalledOnce()
		expect(page.listeners()).toBe(0)
		expect(fake.open()).toHaveLength(0)
	})
})
