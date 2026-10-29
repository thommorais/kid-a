import type { Collection } from '@journ/pb/live'
import type { LiveListState } from '@journ/pb/live-list'
import { type LivePresenceOptions, livePresence } from '@journ/pb/live-presence'
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Status } from './status'
import { usePresence } from './use-presence'

vi.mock('@journ/pb/live-presence', async importOriginal => ({
	...(await importOriginal<typeof import('@journ/pb/live-presence')>()),
	livePresence: vi.fn(),
}))

type Member = { readonly id: string; readonly seenAt: Date }

type Opened = {
	readonly options: LivePresenceOptions
	readonly emit: (state: LiveListState<Member>) => void
	readonly setPage: (page: number) => void
	readonly dispose: () => void
}

const room = { name: 'presence' } as unknown as Collection<{ id: string }, Member>

let opened: Opened[] = []

beforeEach(() => {
	opened = []
	vi.mocked(livePresence).mockImplementation((_collection, _query, options, onChange) => {
		const presence: Opened = { options, emit: onChange as Opened['emit'], setPage: vi.fn(), dispose: vi.fn() }
		opened.push(presence)
		onChange({ status: Status.Loading })
		return presence
	})
})

describe('usePresence', () => {
	it('opens presence with the options and reports its states', () => {
		const { result } = renderHook(() => usePresence(room, { beat: async () => {}, leave: () => {}, every: 500 }))

		act(() => opened[0]?.emit({ status: Status.Ready, items: [], page: 1, perPage: 30, totalItems: 0, totalPages: 0 }))

		expect(opened[0]?.options).toMatchObject({ every: 500 })
		expect(result.current.state).toMatchObject({ status: Status.Ready })
	})

	it('calls the latest beat and leave without opening presence again', () => {
		const first = { beat: vi.fn(async () => {}), leave: vi.fn() }
		const second = { beat: vi.fn(async () => {}), leave: vi.fn() }
		const { rerender } = renderHook(props => usePresence(room, props), { initialProps: first })

		rerender(second)
		void opened[0]?.options.beat()
		opened[0]?.options.leave()

		expect(opened).toHaveLength(1)
		expect(second.beat).toHaveBeenCalledOnce()
		expect(second.leave).toHaveBeenCalledOnce()
		expect(first.beat).not.toHaveBeenCalled()
	})

	it('stays idle when skipped', () => {
		const { result } = renderHook(() => usePresence(room, { beat: async () => {}, leave: () => {}, skip: true }))

		expect(result.current.state).toEqual({ status: Status.Idle })
		expect(opened).toHaveLength(0)
	})
})
