import { ok } from '@journ/fitter-happier/safe-return'
import { describe, expect, it } from 'vitest'
import { RecordAction } from './client'
import {
	type Context,
	EffectType,
	initial,
	type ListOutcome,
	type Message,
	MessageType,
	type Model,
	retryIn,
	Status,
	type Step,
	update,
} from './live-list-model'
import { updatedOf } from './reconcile'

type Row = { readonly id: string; readonly title: string; readonly updated?: string }

type Entity = { readonly id: string; readonly label: string }

const context: Context<Row, Entity> = {
	map: row => ({ id: row.id, label: row.title }),
	version: updatedOf,
	retry: { retries: 2, delay: 100 },
}

const step = update(context)

const play = (messages: readonly Message<Row>[], from: Model<Entity> = initial<Entity>(1)): Step<Entity> =>
	messages.reduce<Step<Entity>>(([model], message) => step(model, message), [from, []])

const page = (rows: readonly Row[], totals: { page?: number; totalItems?: number } = {}): ListOutcome<Row> =>
	ok({ page: 1, perPage: 30, totalItems: rows.length, totalPages: 1, items: rows, ...totals })

const failed = (message: string, isAbort = false): ListOutcome<Row> => ({
	success: false,
	error: { message, code: 500, originalError: { isAbort } },
})

const started: Message<Row> = { type: MessageType.Started }

const refresh: Message<Row> = { type: MessageType.Refresh }

const loaded = (read: number, result: ListOutcome<Row>): Message<Row> => ({ type: MessageType.Loaded, read, result })

const event = (action: string, record: Row): Message<Row> => ({ type: MessageType.Event, event: { action, record } })

const showing = (rows: readonly Row[]) => play([started, loaded(1, page(rows))])[0]

describe('update', () => {
	describe('starting', () => {
		it('reports loading and reads the first page', () => {
			const [model, effects] = play([started])

			expect(effects).toEqual([
				{ type: EffectType.Emit, state: { status: Status.Loading } },
				{ type: EffectType.Read, read: 1, page: 1 },
			])
			expect(model.reading).toBe(true)
		})

		it('reads the page it starts on', () => {
			expect(play([started], initial<Entity>(3))[1]).toContainEqual({ type: EffectType.Read, read: 1, page: 3 })
		})
	})

	describe('a loaded page', () => {
		it('reports the mapped entries with the page and the totals', () => {
			const [, effects] = play([started, loaded(1, page([{ id: 'a', title: 'one' }], { totalItems: 41 }))])

			expect(effects).toEqual([
				{
					type: EffectType.Emit,
					state: {
						status: Status.Ready,
						items: [{ id: 'a', label: 'one' }],
						page: 1,
						perPage: 30,
						totalItems: 41,
						totalPages: 1,
					},
				},
			])
		})

		it('is ignored when a newer read replaced it', () => {
			const before = play([started, { type: MessageType.PageSet, page: 2 }])[0]

			expect(step(before, loaded(1, page([{ id: 'a', title: 'one' }])))).toEqual([before, []])
		})

		it('reports nothing when it changed nothing', () => {
			const before = play([started, loaded(1, page([{ id: 'a', title: 'one', updated: '1' }])), refresh])[0]

			const [model, effects] = step(before, loaded(2, page([{ id: 'a', title: 'one', updated: '1' }])))

			expect(effects).toEqual([])
			expect(model.view).toBe(before.view)
		})

		it('reads again when it was made stale while in flight', () => {
			const [, effects] = play([started, refresh, loaded(1, page([]))])

			expect(effects).toContainEqual({ type: EffectType.Read, read: 2, page: 1 })
		})
	})

	describe('a cancelled read', () => {
		it('is read again, keeping the rows', () => {
			const before = play([started, loaded(1, page([{ id: 'a', title: 'one' }])), refresh])[0]

			const [model, effects] = step(before, loaded(2, failed('aborted', true)))

			expect(effects).toEqual([{ type: EffectType.Read, read: 3, page: 1 }])
			expect(model.view).toBe(before.view)
		})
	})

	describe('a failed read', () => {
		it('reports the failure and schedules a retry', () => {
			const [model, effects] = play([started, loaded(1, failed('offline'))])

			expect(effects).toEqual([
				{ type: EffectType.Emit, state: { status: Status.Failed, message: 'offline' } },
				{ type: EffectType.ScheduleRetry, delay: 100 },
			])
			expect(model.failures).toBe(1)
		})

		it('waits twice as long after each failure, then gives up', () => {
			const retries = play([started, loaded(1, failed('offline')), refresh, loaded(2, failed('offline')), refresh])
			const [, effects] = step(retries[0], loaded(3, failed('offline')))

			expect(play([started, loaded(1, failed('offline')), refresh, loaded(2, failed('offline'))])[1]).toContainEqual({
				type: EffectType.ScheduleRetry,
				delay: 200,
			})
			expect(effects).toEqual([
				{ type: EffectType.Emit, state: { status: Status.Failed, message: 'offline' } },
				{ type: EffectType.CancelRetry },
			])
		})

		it('cancels the retry once a read succeeds', () => {
			const [model, effects] = play([started, loaded(1, failed('offline')), refresh, loaded(2, page([]))])

			expect(effects).toContainEqual({ type: EffectType.CancelRetry })
			expect(model.failures).toBe(0)
		})
	})

	describe('a refresh', () => {
		it('reads again when no read is in flight', () => {
			expect(step(showing([]), refresh)[1]).toEqual([{ type: EffectType.Read, read: 2, page: 1 }])
		})

		it('only marks the page stale while a read is in flight', () => {
			const [model, effects] = play([started, refresh])

			expect(effects).toEqual([])
			expect(model.stale).toBe(true)
		})
	})

	describe('moving page', () => {
		it('reports loading and reads the new page', () => {
			const [, effects] = step(showing([{ id: 'a', title: 'one' }]), { type: MessageType.PageSet, page: 2 })

			expect(effects).toEqual([
				{ type: EffectType.Emit, state: { status: Status.Loading } },
				{ type: EffectType.Read, read: 2, page: 2 },
			])
		})
	})

	describe('a record event', () => {
		it('patches an updated row and reads again', () => {
			const [model, effects] = step(
				showing([{ id: 'a', title: 'one' }]),
				event(RecordAction.Update, { id: 'a', title: 'two' }),
			)

			expect(model.view).toMatchObject({ items: [{ id: 'a', label: 'two' }] })
			expect(effects).toContainEqual({ type: EffectType.Read, read: 2, page: 1 })
		})

		it('removes a deleted row and lowers the total', () => {
			const [model] = step(
				showing([
					{ id: 'a', title: 'one' },
					{ id: 'b', title: 'two' },
				]),
				event(RecordAction.Delete, { id: 'a', title: 'one' }),
			)

			expect(model.view).toMatchObject({ items: [{ id: 'b' }], totalItems: 1 })
		})

		it('leaves a created row to the read, unless the context can place it', () => {
			const before = showing([{ id: 'b', title: 'two' }])
			const created = event(RecordAction.Create, { id: 'a', title: 'one' })
			const placing = update({ ...context, insert: (items, entity) => [entity, ...items] })

			expect(step(before, created)[0].view).toBe(before.view)
			expect(placing(before, created)[0].view).toMatchObject({ items: [{ id: 'a' }, { id: 'b' }], totalItems: 2 })
		})

		it('only reads again on an action it does not know', () => {
			const before = showing([{ id: 'a', title: 'one' }])

			const [model, effects] = step(before, event('archive', { id: 'a', title: 'gone' }))

			expect(model.view).toBe(before.view)
			expect(effects).toEqual([{ type: EffectType.Read, read: 2, page: 1 }])
		})

		it('changes nothing visible before the first page lands', () => {
			const [model] = play([started, event(RecordAction.Update, { id: 'a', title: 'two' })])

			expect(model.view).toEqual({ status: Status.Loading })
		})
	})
})

describe('retryIn', () => {
	it('doubles the delay for each failure up to the retry count', () => {
		expect([0, 1, 2, 3, 4].map(failures => retryIn(failures, 3, 100))).toEqual([undefined, 100, 200, 400, undefined])
	})
})
