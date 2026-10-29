import type { Collection } from '@journ/pb/live'
import { type LiveList, type LiveListQuery, type LiveListState, liveList } from '@journ/pb/live-list'
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Status } from './status'
import { type UseLiveListOptions, useLiveList } from './use-live-list'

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

const mount = (options: UseLiveListOptions<Entity> = {}, collection = issues) =>
	renderHook(props => useLiveList(props.collection, props.options), { initialProps: { collection, options } })

describe('useLiveList', () => {
	it('opens a list with the query and reports its states', () => {
		const { result } = mount({ sort: '-created', perPage: 5 })

		expect(opened).toHaveLength(1)
		expect(opened[0]?.query).toMatchObject({ sort: '-created', perPage: 5 })
		expect(result.current.state).toEqual({ status: Status.Loading })

		act(() => opened[0]?.emit(ready([{ id: 'a' }])))

		expect(result.current.state).toEqual(ready([{ id: 'a' }]))
	})

	it('moves the open list to another page', () => {
		const { result } = mount()

		act(() => result.current.setPage(2))

		expect(opened[0]?.setPage).toHaveBeenCalledWith(2)
	})

	it('keeps the list open across renders with an equal query', () => {
		const { rerender } = mount({ filter: { expr: 'a = {:p0}', params: { p0: 1 } } })

		rerender({ collection: issues, options: { filter: { expr: 'a = {:p0}', params: { p0: 1 } } } })

		expect(opened).toHaveLength(1)
	})

	it('opens a new list and disposes the old one when the query changes', () => {
		const { rerender } = mount({ filter: { expr: 'a = {:p0}', params: { p0: 1 } } })

		rerender({ collection: issues, options: { filter: { expr: 'a = {:p0}', params: { p0: 2 } } } })

		expect(opened).toHaveLength(2)
		expect(opened[0]?.dispose).toHaveBeenCalledOnce()
	})

	it('opens a new list when the collection changes', () => {
		const { rerender } = mount()

		rerender({ collection: { name: 'other' } as unknown as typeof issues, options: {} })

		expect(opened).toHaveLength(2)
	})

	it('disposes the list on unmount', () => {
		const { unmount } = mount()

		unmount()

		expect(opened[0]?.dispose).toHaveBeenCalledOnce()
	})

	describe('skipping', () => {
		it('stays idle without opening a list', () => {
			const { result } = mount({ skip: true })

			expect(result.current.state).toEqual({ status: Status.Idle })
			expect(opened).toHaveLength(0)
		})

		it('opens the list once it is no longer skipped', () => {
			const { result, rerender } = mount({ skip: true })

			rerender({ collection: issues, options: { skip: false } })

			expect(opened).toHaveLength(1)
			expect(result.current.state).toEqual({ status: Status.Loading })
		})

		it('goes idle and disposes the list when skipped later', () => {
			const { result, rerender } = mount()

			rerender({ collection: issues, options: { skip: true } })

			expect(result.current.state).toEqual({ status: Status.Idle })
			expect(opened[0]?.dispose).toHaveBeenCalledOnce()
		})
	})
})
