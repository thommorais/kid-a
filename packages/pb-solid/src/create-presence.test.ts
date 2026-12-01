import type { Collection } from '@journ/pb/live'
import type { LiveListState } from '@journ/pb/live-list'
import { type LivePresenceOptions, livePresence } from '@journ/pb/live-presence'
import { createRoot, createSignal, flush } from 'solid-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type CreatePresenceOptions, createPresence } from './create-presence'
import { Status } from './status'

vi.mock('@journ/pb/live-presence', async importOriginal => ({
	...(await importOriginal<typeof import('@journ/pb/live-presence')>()),
	livePresence: vi.fn(),
}))

type Member = { readonly id: string; readonly seenAt: Date }

type Opened = {
	readonly query: unknown
	readonly options: LivePresenceOptions
	readonly emit: (state: LiveListState<Member>) => void
	readonly setPage: (page: number) => void
	readonly dispose: () => void
}

const room = { name: 'presence' } as unknown as Collection<{ id: string }, Member>

let opened: Opened[] = []

beforeEach(() => {
	opened = []
	vi.mocked(livePresence).mockImplementation((_collection, query, options, onChange) => {
		const presence: Opened = { query, options, emit: onChange as Opened['emit'], setPage: vi.fn(), dispose: vi.fn() }
		opened.push(presence)
		onChange({ status: Status.Loading })
		return presence
	})
})

const mount = (initial: CreatePresenceOptions<Member>) => {
	const mounted = createRoot(dispose => {
		const [options, setOptions] = createSignal(initial)
		return { presence: createPresence(room, options), setOptions, dispose }
	})
	flush()
	return mounted
}

describe('createPresence', () => {
	it('opens presence with the options and reports its states', () => {
		const { presence, dispose } = mount({ beat: async () => {}, leave: () => {}, every: 500 })

		opened[0]?.emit({ status: Status.Ready, items: [], page: 1, perPage: 30, totalItems: 0, totalPages: 0 })
		flush()

		expect(opened[0]?.options).toMatchObject({ every: 500 })
		expect(presence.state()).toMatchObject({ status: Status.Ready })
		dispose()
	})

	it('splits the list query from the presence options', () => {
		const visibility = { visible: () => true, onChange: () => () => {}, onLeave: () => () => {} }
		const { dispose } = mount({
			beat: async () => {},
			leave: () => {},
			sort: 'name',
			every: 500,
			visibility,
			skip: false,
		})

		expect(opened[0]?.query).toEqual({ sort: 'name' })
		expect(Object.keys(opened[0]?.options ?? {}).sort()).toEqual(['beat', 'every', 'leave', 'visibility'])
		dispose()
	})

	it('moves the open presence to another page', () => {
		const { presence, dispose } = mount({ beat: async () => {}, leave: () => {} })

		presence.setPage(2)

		expect(opened[0]?.setPage).toHaveBeenCalledWith(2)
		dispose()
	})

	it('calls the latest beat and leave without opening presence again', () => {
		const first = { beat: vi.fn(async () => {}), leave: vi.fn() }
		const second = { beat: vi.fn(async () => {}), leave: vi.fn() }
		const { setOptions, dispose } = mount(first)

		setOptions(second)
		flush()
		void opened[0]?.options.beat()
		opened[0]?.options.leave()

		expect(opened).toHaveLength(1)
		expect(second.beat).toHaveBeenCalledOnce()
		expect(second.leave).toHaveBeenCalledOnce()
		expect(first.beat).not.toHaveBeenCalled()
		dispose()
	})

	it('opens presence again when the heartbeat interval changes', () => {
		const { setOptions, dispose } = mount({ beat: async () => {}, leave: () => {}, every: 500 })

		setOptions({ beat: async () => {}, leave: () => {}, every: 1000 })
		flush()

		expect(opened).toHaveLength(2)
		expect(opened[0]?.dispose).toHaveBeenCalledOnce()
		dispose()
	})

	it('stays idle when skipped', () => {
		const { presence, dispose } = mount({ beat: async () => {}, leave: () => {}, skip: true })

		expect(presence.state()).toEqual({ status: Status.Idle })
		expect(opened).toHaveLength(0)
		dispose()
	})
})
