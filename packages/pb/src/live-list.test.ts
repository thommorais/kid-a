import { afterEach, describe, expect, it, vi } from 'vitest'
import { RecordAction, Topic } from './client'
import { Comparator } from './filter-builder'
import { type Collection, type CollectionConfig, collection, createLive, type Live } from './live'
import { type LiveList, type LiveListQuery, type LiveListState, liveList, Status } from './live-list'
import { createFakeClient, type Row } from './test/fake-client'
import { where } from './where'

type Entity = { readonly id: string; readonly label: string }

type Fake = ReturnType<typeof createFakeClient>

const toEntity = (row: Row): Entity => ({ id: row.id, label: row.title.toUpperCase() })

const tick = async () => {
	for (let hop = 0; hop < 10; hop += 1) await Promise.resolve()
}

const answer = async (fake: Fake, rows: readonly Row[]) => {
	await tick()

	while (fake.pending().length > 0) {
		for (const read of fake.pending()) read.resolve(rows)
		await tick()
	}
}

const lists: LiveList[] = []

const issuesOf = (live: Live, config: Partial<CollectionConfig<Row, Entity>> = {}): Collection<Row, Entity> =>
	collection(live, 'issues', { map: toEntity, ...config })

const watch = (issues: Collection<Row, Entity>, query: LiveListQuery<Entity> = {}) => {
	const states: LiveListState<Entity>[] = []
	const list = liveList(issues, query, state => states.push(state))
	lists.push(list)

	return { list, states, latest: () => states.at(-1) }
}

const open = (fake: Fake, query: LiveListQuery<Entity> = {}, config: Partial<CollectionConfig<Row, Entity>> = {}) =>
	watch(issuesOf(createLive(fake.client), config), query)

afterEach(() => {
	for (const list of lists.splice(0)) list.dispose()
	vi.useRealTimers()
})

describe('liveList', () => {
	describe('reading', () => {
		it('reports loading at once', () => {
			const { states } = open(createFakeClient())

			expect(states).toEqual([{ status: Status.Loading }])
		})

		it('reports the mapped entries with the page and the totals', async () => {
			const fake = createFakeClient()
			const { latest } = open(fake)
			await tick()

			fake.pending()[0]?.resolve([{ id: 'a', title: 'first' }], { totalItems: 41, totalPages: 3 })
			await tick()

			expect(latest()).toEqual({
				status: Status.Ready,
				items: [{ id: 'a', label: 'FIRST' }],
				page: 1,
				perPage: 30,
				totalItems: 41,
				totalPages: 3,
			})
		})

		it('reads the named collection, from the first page, 30 at a time by default', async () => {
			const fake = createFakeClient()

			open(fake)
			await tick()

			expect(fake.reads[0]).toMatchObject({ collection: 'issues', page: 1, perPage: 30 })
		})

		it('sends the filter, the sort, the page and the page size', async () => {
			const fake = createFakeClient()
			const issues = issuesOf(createLive(fake.client))

			watch(issues, {
				filter: where(issues, [{ field: 'title', comparator: Comparator.Eq, value: 'open' }]),
				sort: '-created',
				page: 2,
				perPage: 5,
			})
			await tick()

			expect(fake.reads[0]).toMatchObject({
				page: 2,
				perPage: 5,
				options: { filter: 'title = {:p0} {"p0":"open"}', sort: '-created' },
			})
		})

		it('sends the expand of the collection on the read and on the subscription', async () => {
			const fake = createFakeClient()

			open(fake, {}, { expand: 'author' })
			await tick()

			expect(fake.reads[0]?.options).toMatchObject({ expand: 'author' })
			expect(fake.subscriptions[0]?.options).toMatchObject({ expand: 'author' })
		})

		it('sends neither filter, sort nor expand when there is none', async () => {
			const fake = createFakeClient()
			const issues = issuesOf(createLive(fake.client))

			watch(issues, { filter: where(issues, [{ field: 'title', comparator: Comparator.Eq, value: undefined }]) })
			await tick()

			expect(fake.reads[0]?.options).not.toHaveProperty('filter')
			expect(fake.reads[0]?.options).not.toHaveProperty('sort')
			expect(fake.reads[0]?.options).not.toHaveProperty('expand')
		})

		it('reports a read that failed', async () => {
			const fake = createFakeClient()
			const { latest } = open(fake, { retry: { retries: 0, delay: 0 } })
			await tick()

			for (const read of fake.pending()) read.fail(new Error('Forbidden'))
			await tick()

			expect(latest()).toEqual({ status: Status.Failed, message: 'Forbidden' })
		})
	})

	describe('stable references', () => {
		it('keeps the entity of a record whose updated value did not change', async () => {
			const fake = createFakeClient()
			const { latest } = open(fake)
			await answer(fake, [
				{ id: 'a', title: 'one', updated: '1' },
				{ id: 'b', title: 'two', updated: '1' },
			])
			const [a] = (latest() as { items: readonly Entity[] }).items

			fake.emit(RecordAction.Update, { id: 'b', title: 'three', updated: '2' })
			await answer(fake, [
				{ id: 'a', title: 'one', updated: '1' },
				{ id: 'b', title: 'three', updated: '2' },
			])

			expect(latest()).toMatchObject({ items: [{ id: 'a' }, { id: 'b', label: 'THREE' }] })
			expect((latest() as { items: readonly Entity[] }).items[0]).toBe(a)
		})

		it('does not report a read that changed nothing', async () => {
			const fake = createFakeClient()
			const { states } = open(fake)
			await answer(fake, [{ id: 'a', title: 'one', updated: '1' }])
			const reported = states.length

			fake.reconnect()
			await answer(fake, [{ id: 'a', title: 'one', updated: '1' }])

			expect(states).toHaveLength(reported)
		})

		it('reads the version with the reader of the collection', async () => {
			const fake = createFakeClient()
			const { states, latest } = open(fake, {}, { version: row => row.title })
			await answer(fake, [{ id: 'a', title: 'one' }])
			const [a] = (latest() as { items: readonly Entity[] }).items
			const reported = states.length

			fake.reconnect()
			await answer(fake, [{ id: 'a', title: 'one' }])

			expect(states).toHaveLength(reported)
			expect((latest() as { items: readonly Entity[] }).items[0]).toBe(a)
		})
	})

	describe('realtime', () => {
		it('subscribes to every record of the collection, under the same filter as the read', async () => {
			const fake = createFakeClient()
			const issues = issuesOf(createLive(fake.client))

			watch(issues, { filter: where(issues, [{ field: 'title', comparator: Comparator.Eq, value: 'open' }]) })
			await tick()

			expect(fake.subscriptions).toHaveLength(1)
			expect(fake.subscriptions[0]).toMatchObject({
				collection: 'issues',
				topic: Topic.AllRecords,
				options: { filter: fake.reads[0]?.options?.filter },
			})
		})

		it('reads again once the subscription is live, to cover the gap before it', async () => {
			const fake = createFakeClient()
			const { latest } = open(fake)
			await tick()

			fake.pending()[0]?.resolve([{ id: 'a', title: 'stale' }])
			await tick()
			expect(fake.pending()).toHaveLength(1)

			fake.pending()[0]?.resolve([{ id: 'a', title: 'fresh' }])
			await tick()

			expect(latest()).toMatchObject({ items: [{ id: 'a', label: 'FRESH' }] })
			expect(fake.pending()).toHaveLength(0)
		})

		it('shows an update at once, then the page the server sends back', async () => {
			const fake = createFakeClient()
			const { latest } = open(fake)
			await answer(fake, [
				{ id: 'a', title: 'one' },
				{ id: 'b', title: 'two' },
			])

			fake.emit(RecordAction.Update, { id: 'a', title: 'changed' })

			expect(latest()).toMatchObject({
				items: [
					{ id: 'a', label: 'CHANGED' },
					{ id: 'b', label: 'TWO' },
				],
			})

			await answer(fake, [
				{ id: 'b', title: 'two' },
				{ id: 'a', title: 'changed' },
			])

			expect(latest()).toMatchObject({ items: [{ id: 'b' }, { id: 'a' }] })
		})

		it('removes a deleted row at once, then refills the page from the server', async () => {
			const fake = createFakeClient()
			const { latest } = open(fake)
			await answer(fake, [
				{ id: 'a', title: 'one' },
				{ id: 'b', title: 'two' },
			])

			fake.emit(RecordAction.Delete, { id: 'a', title: 'one' })

			expect(latest()).toMatchObject({ items: [{ id: 'b' }] })

			await answer(fake, [
				{ id: 'b', title: 'two' },
				{ id: 'c', title: 'three' },
			])

			expect(latest()).toMatchObject({ items: [{ id: 'b' }, { id: 'c' }] })
		})

		it('waits for the server to place a created row', async () => {
			const fake = createFakeClient()
			const { latest } = open(fake)
			await answer(fake, [{ id: 'b', title: 'two' }])

			fake.emit(RecordAction.Create, { id: 'a', title: 'one' })

			expect(latest()).toMatchObject({ items: [{ id: 'b' }] })
			expect(fake.pending()).toHaveLength(1)

			await answer(fake, [
				{ id: 'a', title: 'one' },
				{ id: 'b', title: 'two' },
			])

			expect(latest()).toMatchObject({ items: [{ id: 'a' }, { id: 'b' }] })
		})

		it('shows a created row at once when the query can place it, then the page the server sends back', async () => {
			const fake = createFakeClient()
			const insert = (items: readonly Entity[], entity: Entity) =>
				[...items, entity].sort((left, right) => left.id.localeCompare(right.id))
			const { latest } = open(fake, { insert })
			await answer(fake, [{ id: 'b', title: 'two' }])

			fake.emit(RecordAction.Create, { id: 'a', title: 'one' })

			expect(latest()).toMatchObject({ items: [{ id: 'a' }, { id: 'b' }] })
			expect(fake.pending()).toHaveLength(1)

			await answer(fake, [{ id: 'b', title: 'two' }])

			expect(latest()).toMatchObject({ items: [{ id: 'b' }] })
		})

		it('answers a burst of events with one read in flight and one after it', async () => {
			const fake = createFakeClient()
			open(fake)
			await answer(fake, [{ id: 'a', title: 'one' }])
			const before = fake.reads.length

			fake.emit(RecordAction.Update, { id: 'a', title: 'two' })
			fake.emit(RecordAction.Update, { id: 'a', title: 'three' })
			fake.emit(RecordAction.Update, { id: 'a', title: 'four' })

			expect(fake.pending()).toHaveLength(1)

			await answer(fake, [{ id: 'a', title: 'four' }])

			expect(fake.reads).toHaveLength(before + 2)
		})

		it('reads again on an action it does not know, without touching the rows', async () => {
			const fake = createFakeClient()
			const { states } = open(fake)
			await answer(fake, [{ id: 'a', title: 'one' }])
			const reported = states.length

			fake.emit('archive', { id: 'a', title: 'gone' })

			expect(states).toHaveLength(reported)
			expect(fake.pending()).toHaveLength(1)
		})

		it('reads again after a reconnect', async () => {
			const fake = createFakeClient()
			const { latest } = open(fake)
			await answer(fake, [{ id: 'a', title: 'one' }])

			fake.reconnect()
			await answer(fake, [{ id: 'a', title: 'missed' }])

			expect(latest()).toMatchObject({ items: [{ id: 'a', label: 'MISSED' }] })
		})
	})

	describe('paging', () => {
		it('reads the page it is moved to', async () => {
			const fake = createFakeClient()
			const { list, latest } = open(fake)
			await answer(fake, [{ id: 'a', title: 'one' }])

			list.setPage(2)

			expect(latest()).toEqual({ status: Status.Loading })
			expect(fake.pending()[0]).toMatchObject({ page: 2 })

			await answer(fake, [{ id: 'z', title: 'last' }])

			expect(latest()).toMatchObject({ items: [{ id: 'z' }], page: 2 })
		})

		it('keeps one subscription across pages', async () => {
			const fake = createFakeClient()
			const { list } = open(fake)
			await answer(fake, [])

			list.setPage(2)
			await answer(fake, [])

			expect(fake.subscriptions).toHaveLength(1)
		})
	})

	describe('cancelled reads', () => {
		it('reads under one request key per list, different from any other list', async () => {
			const fake = createFakeClient()
			const issues = issuesOf(createLive(fake.client))
			const first = watch(issues)
			watch(issues)
			await answer(fake, [])
			first.list.setPage(2)
			await tick()

			const keys = new Set(fake.reads.map(read => read.options?.requestKey))

			expect(keys.size).toBe(2)
			expect([...keys].every(key => typeof key === 'string' && key.length > 0)).toBe(true)
		})

		it('ignores a read cancelled by the one that replaced it', async () => {
			const fake = createFakeClient()
			const { list, latest } = open(fake)
			await answer(fake, [{ id: 'a', title: 'one' }])
			list.setPage(2)
			await tick()
			const replaced = fake.pending()[0]
			list.setPage(3)
			await tick()
			const reads = fake.reads.length

			replaced?.abort()
			await tick()

			expect(latest()).toEqual({ status: Status.Loading })
			expect(fake.reads).toHaveLength(reads)

			await answer(fake, [{ id: 'c', title: 'third' }])

			expect(latest()).toMatchObject({ items: [{ id: 'c' }] })
		})

		it('reads again when a read is cancelled with nothing replacing it', async () => {
			const fake = createFakeClient()
			const { list, latest } = open(fake)
			await answer(fake, [{ id: 'a', title: 'one' }])
			list.setPage(2)
			await tick()
			const reads = fake.reads.length

			fake.pending()[0]?.abort()
			await tick()

			expect(latest()).toEqual({ status: Status.Loading })
			expect(fake.reads).toHaveLength(reads + 1)
			expect(fake.pending()[0]).toMatchObject({ page: 2 })
		})

		it('keeps the rows while a cancelled refresh is repeated', async () => {
			const fake = createFakeClient()
			const { latest } = open(fake)
			await answer(fake, [{ id: 'a', title: 'one' }])
			fake.reconnect()
			await tick()

			fake.pending()[0]?.abort()
			await tick()

			expect(latest()).toMatchObject({ status: Status.Ready, items: [{ id: 'a' }] })
			expect(fake.pending()).toHaveLength(1)
		})

		it('keeps two lists over one collection apart', async () => {
			const fake = createFakeClient()
			const issues = issuesOf(createLive(fake.client))
			const first = watch(issues)
			const second = watch(issues)
			await answer(fake, [{ id: 'a', title: 'one' }])

			first.list.setPage(2)
			await tick()

			expect(first.latest()).toEqual({ status: Status.Loading })
			expect(second.latest()).toMatchObject({ status: Status.Ready, page: 1 })
		})
	})

	describe('disposing', () => {
		it('closes the subscription', async () => {
			const fake = createFakeClient()
			const { list } = open(fake)
			await answer(fake, [])

			list.dispose()
			await tick()

			expect(fake.open()).toHaveLength(0)
		})

		it('closes a subscription that opens after it was disposed', async () => {
			const fake = createFakeClient()

			open(fake).list.dispose()
			await tick()

			expect(fake.open()).toHaveLength(0)
		})

		it('ignores reads, events and reconnects that come after it', async () => {
			const fake = createFakeClient()
			const { list, states } = open(fake)
			await answer(fake, [{ id: 'a', title: 'one' }])
			const reported = states.length
			const reads = fake.reads.length

			list.dispose()
			fake.reconnect()
			fake.emit(RecordAction.Update, { id: 'a', title: 'two' })
			await answer(fake, [{ id: 'b', title: 'two' }])

			expect(fake.reads).toHaveLength(reads)
			expect(states).toHaveLength(reported)
		})
	})

	describe('retrying', () => {
		const failAll = async (fake: Fake) => {
			await tick()

			while (fake.pending().length > 0) {
				for (const read of fake.pending()) read.fail(new Error('offline'))
				await tick()
			}
		}

		const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms)

		it('reads again after a failed read, waiting the delay of the live client', async () => {
			vi.useFakeTimers()
			const fake = createFakeClient()
			watch(issuesOf(createLive(fake.client, { retry: { retries: 3, delay: 100 } })))
			await failAll(fake)
			const before = fake.reads.length

			await wait(99)
			expect(fake.reads).toHaveLength(before)
			await wait(60_000)
			expect(fake.pending()).toHaveLength(1)
		})

		it('gives up after the last retry and keeps the failure', async () => {
			vi.useFakeTimers()
			const fake = createFakeClient()
			const { latest } = open(fake, { retry: { retries: 2, delay: 10 } })

			for (let round = 0; round < 10; round += 1) {
				await failAll(fake)
				await wait(60_000)
			}
			const reads = fake.reads.length
			await wait(600_000)

			expect(fake.reads).toHaveLength(reads)
			expect(latest()).toEqual({ status: Status.Failed, message: 'offline' })
		})

		it('shows the page once a retry succeeds', async () => {
			vi.useFakeTimers()
			const fake = createFakeClient()
			const { latest } = open(fake, { retry: { retries: 3, delay: 10 } })
			await failAll(fake)

			await wait(60_000)
			fake.pending()[0]?.resolve([{ id: 'a', title: 'back' }])
			await tick()

			expect(latest()).toMatchObject({ status: Status.Ready, items: [{ id: 'a', label: 'BACK' }] })
		})

		it('drops a scheduled retry when disposed', async () => {
			vi.useFakeTimers()
			const fake = createFakeClient()
			const { list } = open(fake, { retry: { retries: 3, delay: 10 } })
			await failAll(fake)
			const reads = fake.reads.length

			list.dispose()
			await wait(600_000)

			expect(fake.reads).toHaveLength(reads)
		})
	})
})
