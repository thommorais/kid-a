import type { Collection } from '@journ/pb/live'
import { type LiveList, type LiveListQuery, type LiveListState, liveList } from '@journ/pb/live-list'
import { createRoot, createSignal, flush } from 'solid-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type CreateLiveListOptions, createLiveList } from './create-live-list'
import { Status } from './status'

vi.mock('@journ/pb/live-list', async importOriginal => ({
	...(await importOriginal<typeof import('@journ/pb/live-list')>()),
	liveList: vi.fn(),
}))

type Entity = { readonly id: string }

type Opened = LiveList & {
	readonly query: LiveListQuery<Entity>
	readonly emit: (state: LiveListState<Entity>) => void
}

const issues = { name: 'issues' } as unknown as Collection<{ id: string }, Entity>

const ready = (items: readonly Entity[]): LiveListState<Entity> => ({
	status: Status.Ready,
	items,
	page: 1,
	perPage: 30,
	totalItems: items.length,
	totalPages: 1,
})

let opened: Opened[] = []

beforeEach(() => {
	opened = []
	vi.mocked(liveList).mockImplementation((_collection, query, onChange) => {
		const list: Opened = {
			query: query as LiveListQuery<Entity>,
			emit: onChange as Opened['emit'],
			setPage: vi.fn(),
			dispose: vi.fn(),
		}
		opened.push(list)
		onChange({ status: Status.Loading })
		return list
	})
})

const mount = (initial: CreateLiveListOptions<Entity> = {}, initialCollection = issues) => {
	const mounted = createRoot(dispose => {
		const [options, setOptions] = createSignal(initial)
		const [collection, setCollection] = createSignal(initialCollection)
		return { list: createLiveList(collection, options), setOptions, setCollection, dispose }
	})
	flush()
	return mounted
}

describe('createLiveList', () => {
	it('opens a list with the query and reports its states', () => {
		const { list, dispose } = mount({ sort: '-created', perPage: 5 })

		expect(opened).toHaveLength(1)
		expect(opened[0]?.query).toMatchObject({ sort: '-created', perPage: 5 })
		expect(list.state()).toEqual({ status: Status.Loading })

		opened[0]?.emit(ready([{ id: 'a' }]))
		flush()

		expect(list.state()).toEqual(ready([{ id: 'a' }]))
		dispose()
	})

	it('passes only the query to the list', () => {
		const { dispose } = mount({ sort: 'title', skip: false })

		expect(opened[0]?.query).toEqual({ sort: 'title' })
		dispose()
	})

	it('accepts plain values for the collection and the options', () => {
		const { list, dispose } = createRoot(dispose => ({ list: createLiveList(issues, { sort: 'title' }), dispose }))
		flush()

		expect(opened[0]?.query).toMatchObject({ sort: 'title' })
		expect(list.state()).toEqual({ status: Status.Loading })
		dispose()
	})

	it('moves the open list to another page', () => {
		const { list, dispose } = mount()

		list.setPage(2)

		expect(opened[0]?.setPage).toHaveBeenCalledWith(2)
		dispose()
	})

	it('keeps the list open when the options change to an equal query', () => {
		const { setOptions, dispose } = mount({ filter: { expr: 'a = {:p0}', params: { p0: 1 } } })

		setOptions({ filter: { expr: 'a = {:p0}', params: { p0: 1 } } })
		flush()

		expect(opened).toHaveLength(1)
		dispose()
	})

	it('opens a new list and disposes the old one when the query changes', () => {
		const { setOptions, dispose } = mount({ filter: { expr: 'a = {:p0}', params: { p0: 1 } } })

		setOptions({ filter: { expr: 'a = {:p0}', params: { p0: 2 } } })
		flush()

		expect(opened).toHaveLength(2)
		expect(opened[0]?.dispose).toHaveBeenCalledOnce()
		dispose()
	})

	it('opens a new list when the collection changes', () => {
		const { setCollection, dispose } = mount()

		setCollection({ name: 'other' } as unknown as typeof issues)
		flush()

		expect(opened).toHaveLength(2)
		dispose()
	})

	it('disposes the list when its owner is disposed', () => {
		const { dispose } = mount()

		dispose()

		expect(opened[0]?.dispose).toHaveBeenCalledOnce()
	})

	describe('skipping', () => {
		it('stays idle without opening a list', () => {
			const { list, dispose } = mount({ skip: true })

			expect(list.state()).toEqual({ status: Status.Idle })
			expect(opened).toHaveLength(0)
			dispose()
		})

		it('opens the list once it is no longer skipped', () => {
			const { list, setOptions, dispose } = mount({ skip: true })

			setOptions({ skip: false })
			flush()

			expect(opened).toHaveLength(1)
			expect(list.state()).toEqual({ status: Status.Loading })
			dispose()
		})

		it('goes idle and disposes the list when skipped later', () => {
			const { list, setOptions, dispose } = mount()

			setOptions({ skip: true })
			flush()

			expect(list.state()).toEqual({ status: Status.Idle })
			expect(opened[0]?.dispose).toHaveBeenCalledOnce()
			dispose()
		})
	})
})
