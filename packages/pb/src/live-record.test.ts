import { afterEach, describe, expect, it } from 'vitest'
import { RecordAction, Topic } from './client'
import { collection, createLive } from './live'
import { type LiveRecordState, liveRecord, Status } from './live-record'
import { createFakeClient, type Row } from './test/fake-client'

type Entity = { readonly id: string; readonly label: string }

type Fake = ReturnType<typeof createFakeClient>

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

const disposers: (() => void)[] = []

const open = (fake: Fake, id: string) => {
	const issues = collection(createLive(fake.client), 'issues', {
		map: (row: Row): Entity => ({ id: row.id, label: row.title.toUpperCase() }),
	})
	const states: LiveRecordState<Entity>[] = []
	const record = liveRecord(issues, id, state => states.push(state))
	disposers.push(record.dispose)

	return { record, states, latest: () => states.at(-1) }
}

afterEach(() => {
	for (const dispose of disposers.splice(0)) dispose()
})

describe('liveRecord', () => {
	it('reads one record by id and subscribes under the same filter', async () => {
		const fake = createFakeClient()

		open(fake, 'a')
		await tick()

		expect(fake.reads[0]).toMatchObject({ perPage: 1, options: { filter: 'id = {:id} {"id":"a"}' } })
		expect(fake.subscriptions[0]).toMatchObject({
			topic: Topic.AllRecords,
			options: { filter: 'id = {:id} {"id":"a"}' },
		})
	})

	it('reports loading, then the mapped record', async () => {
		const fake = createFakeClient()
		const { states } = open(fake, 'a')

		await answer(fake, [{ id: 'a', title: 'one', updated: '1' }])

		expect(states).toEqual([{ status: Status.Loading }, { status: Status.Ready, item: { id: 'a', label: 'ONE' } }])
	})

	it('reports no item when the record does not exist', async () => {
		const fake = createFakeClient()
		const { latest } = open(fake, 'missing')

		await answer(fake, [])

		expect(latest()).toEqual({ status: Status.Ready, item: undefined })
	})

	it('reports an update at once', async () => {
		const fake = createFakeClient()
		const { latest } = open(fake, 'a')
		await answer(fake, [{ id: 'a', title: 'one' }])

		fake.emit(RecordAction.Update, { id: 'a', title: 'two' })

		expect(latest()).toEqual({ status: Status.Ready, item: { id: 'a', label: 'TWO' } })
	})

	it('reports no item once the record is deleted', async () => {
		const fake = createFakeClient()
		const { latest } = open(fake, 'a')
		await answer(fake, [{ id: 'a', title: 'one' }])

		fake.emit(RecordAction.Delete, { id: 'a', title: 'one' })

		expect(latest()).toEqual({ status: Status.Ready, item: undefined })
	})

	it('reports a failed read', async () => {
		const fake = createFakeClient()
		const issues = collection(createLive(fake.client), 'issues', { map: (row: Row) => ({ id: row.id }) })
		const states: unknown[] = []
		disposers.push(liveRecord(issues, 'a', state => states.push(state), { retry: { retries: 0, delay: 0 } }).dispose)
		await tick()

		for (const read of fake.pending()) read.fail(new Error('Forbidden'))
		await tick()

		expect(states.at(-1)).toEqual({ status: Status.Failed, message: 'Forbidden' })
	})

	it('closes the subscription when disposed', async () => {
		const fake = createFakeClient()
		const { record } = open(fake, 'a')
		await answer(fake, [])

		record.dispose()
		await tick()

		expect(fake.open()).toHaveLength(0)
	})
})
