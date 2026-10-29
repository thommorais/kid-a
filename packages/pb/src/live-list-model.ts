import type { Safe } from '@journ/fitter-happier/safe-return'
import type { ErrorResponse } from '@journ/fitter-happier/try-catch'
import { isRecordAction, type ListResult, RecordAction, type RecordEvent } from './client'
import { type Identified, type Known, reconcile } from './reconcile'

type Entity = Record<'id', unknown>

const Status = {
	Loading: 'loading',
	Ready: 'ready',
	Failed: 'failed',
} as const

type Status = (typeof Status)[keyof typeof Status]

type Ready<TEntity> = {
	readonly status: typeof Status.Ready
	readonly items: readonly TEntity[]
	readonly page: number
	readonly perPage: number
	readonly totalItems: number
	readonly totalPages: number
}

type LiveListState<TEntity> =
	| { readonly status: typeof Status.Loading }
	| Ready<TEntity>
	| { readonly status: typeof Status.Failed; readonly message: string }

type Insert<TEntity> = (items: readonly TEntity[], entity: TEntity) => readonly TEntity[]

type Retry = {
	readonly retries: number
	readonly delay: number
}

type ListOutcome<TRecord> = Safe<ListResult<TRecord>, ErrorResponse>

const MessageType = {
	Started: 'started',
	PageSet: 'pageSet',
	Loaded: 'loaded',
	Event: 'event',
	Refresh: 'refresh',
} as const

type MessageType = (typeof MessageType)[keyof typeof MessageType]

type Message<TRecord> =
	| { readonly type: typeof MessageType.Started }
	| { readonly type: typeof MessageType.PageSet; readonly page: number }
	| { readonly type: typeof MessageType.Loaded; readonly read: number; readonly result: ListOutcome<TRecord> }
	| { readonly type: typeof MessageType.Event; readonly event: RecordEvent<TRecord> }
	| { readonly type: typeof MessageType.Refresh }

const EffectType = {
	Read: 'read',
	Emit: 'emit',
	ScheduleRetry: 'scheduleRetry',
	CancelRetry: 'cancelRetry',
} as const

type EffectType = (typeof EffectType)[keyof typeof EffectType]

type Effect<TEntity> =
	| { readonly type: typeof EffectType.Read; readonly read: number; readonly page: number }
	| { readonly type: typeof EffectType.Emit; readonly state: LiveListState<TEntity> }
	| { readonly type: typeof EffectType.ScheduleRetry; readonly delay: number }
	| { readonly type: typeof EffectType.CancelRetry }

type Model<TEntity> = {
	readonly view: LiveListState<TEntity>
	readonly known: Known<TEntity>
	readonly page: number
	readonly read: number
	readonly reading: boolean
	readonly stale: boolean
	readonly failures: number
}

type Context<TRecord, TEntity> = {
	readonly map: (record: TRecord) => TEntity
	readonly version: (record: TRecord) => unknown
	readonly insert?: Insert<TEntity>
	readonly retry: Retry
}

type Step<TEntity> = readonly [Model<TEntity>, readonly Effect<TEntity>[]]

const loading = { status: Status.Loading } as const

const initial = <TEntity>(page: number): Model<TEntity> => ({
	view: loading,
	known: new Map(),
	page,
	read: 0,
	reading: false,
	stale: false,
	failures: 0,
})

const retryIn = (failures: number, retries: number, delay: number): number | undefined =>
	failures === 0 || failures > retries ? undefined : delay * 2 ** (failures - 1)

const isAbort = ({ originalError }: ErrorResponse): boolean =>
	(originalError as { readonly isAbort?: unknown } | undefined)?.isAbort === true

const sameView = <TEntity>(current: LiveListState<TEntity>, next: Ready<TEntity>): boolean =>
	current.status === Status.Ready &&
	current.page === next.page &&
	current.perPage === next.perPage &&
	current.totalItems === next.totalItems &&
	current.totalPages === next.totalPages &&
	current.items.length === next.items.length &&
	current.items.every((item, at) => item === next.items[at])

const replace = <TEntity extends Entity>(items: readonly TEntity[], entity: TEntity): readonly TEntity[] =>
	items.map(item => (item.id === entity.id ? entity : item))

const place = <TEntity extends Entity>(
	items: readonly TEntity[],
	entity: TEntity,
	insert: Insert<TEntity> | undefined,
): readonly TEntity[] => {
	if (items.some(item => item.id === entity.id)) return replace(items, entity)

	return insert ? insert(items, entity) : items
}

const patchItems = <TEntity extends Entity>(
	items: readonly TEntity[],
	action: RecordAction,
	entity: TEntity,
	insert: Insert<TEntity> | undefined,
): readonly TEntity[] => {
	if (action === RecordAction.Create) return place(items, entity, insert)
	if (action === RecordAction.Delete) return items.filter(item => item.id !== entity.id)

	return replace(items, entity)
}

const patch = <TEntity extends Entity>(
	view: LiveListState<TEntity>,
	action: RecordAction,
	entity: TEntity,
	insert: Insert<TEntity> | undefined,
): LiveListState<TEntity> => {
	if (view.status !== Status.Ready) return view

	const items = patchItems(view.items, action, entity, insert)
	if (items === view.items) return view

	return { ...view, items, totalItems: view.totalItems + items.length - view.items.length }
}

const startRead = <TEntity>(model: Model<TEntity>, view: LiveListState<TEntity> = model.view): Step<TEntity> => {
	const read = model.read + 1

	return [{ ...model, view, read, reading: true, stale: false }, [{ type: EffectType.Read, read, page: model.page }]]
}

const refresh = <TEntity>(model: Model<TEntity>): Step<TEntity> =>
	model.reading ? [{ ...model, stale: true }, []] : startRead(model)

const thenReadIfStale = <TEntity>([model, effects]: Step<TEntity>, stale: boolean): Step<TEntity> => {
	if (!stale) return [model, effects]

	const [next, reads] = startRead(model)
	return [next, [...effects, ...reads]]
}

const retryEffect = <TEntity>(failures: number, { retries, delay }: Retry): Effect<TEntity> => {
	const wait = retryIn(failures, retries, delay)
	return wait === undefined ? { type: EffectType.CancelRetry } : { type: EffectType.ScheduleRetry, delay: wait }
}

const settle = <TRecord extends Identified, TEntity>(
	context: Context<TRecord, TEntity>,
	model: Model<TEntity>,
	result: ListOutcome<TRecord>,
): Step<TEntity> => {
	const done = { ...model, reading: false }

	if (!result.success) {
		const failures = model.failures + 1
		const failed: Step<TEntity> = [
			{ ...done, view: { status: Status.Failed, message: result.error.message }, failures },
			[retryEffect(failures, context.retry)],
		]
		return thenReadIfStale(failed, model.stale)
	}

	const { items, known } = reconcile(result.data.items, context.map, context.version, model.known)
	const { page, perPage, totalItems, totalPages } = result.data
	const ready: Ready<TEntity> = { status: Status.Ready, items, page, perPage, totalItems, totalPages }
	const loaded: Step<TEntity> = [
		{ ...done, view: sameView(model.view, ready) ? model.view : ready, known, failures: 0 },
		model.failures > 0 ? [{ type: EffectType.CancelRetry }] : [],
	]

	return thenReadIfStale(loaded, model.stale)
}

const onEvent = <TRecord extends Identified, TEntity extends Entity>(
	context: Context<TRecord, TEntity>,
	model: Model<TEntity>,
	{ action, record }: RecordEvent<TRecord>,
): Step<TEntity> => {
	if (!isRecordAction(action)) return refresh(model)

	const entity = context.map(record)
	const known = new Map(model.known).set(record.id, { version: context.version(record), entity })

	return refresh({ ...model, known, view: patch(model.view, action, entity, context.insert) })
}

const transition = <TRecord extends Identified, TEntity extends Entity>(
	context: Context<TRecord, TEntity>,
	model: Model<TEntity>,
	message: Message<TRecord>,
): Step<TEntity> => {
	switch (message.type) {
		case MessageType.Started: {
			const [next, effects] = startRead(model)
			return [next, [{ type: EffectType.Emit, state: model.view }, ...effects]]
		}
		case MessageType.PageSet:
			return startRead({ ...model, page: message.page }, message.page === model.page ? model.view : loading)
		case MessageType.Loaded:
			if (message.read !== model.read) return [model, []]
			if (!message.result.success && isAbort(message.result.error)) return startRead(model)
			return settle(context, model, message.result)
		case MessageType.Event:
			return onEvent(context, model, message.event)
		case MessageType.Refresh:
			return refresh(model)
	}
}

const update =
	<TRecord extends Identified, TEntity extends Entity>(context: Context<TRecord, TEntity>) =>
	(model: Model<TEntity>, message: Message<TRecord>): Step<TEntity> => {
		const [next, effects] = transition(context, model, message)

		return next.view === model.view
			? [next, effects]
			: [next, [{ type: EffectType.Emit, state: next.view }, ...effects]]
	}

export { EffectType, initial, MessageType, retryIn, Status, update }
export type { Context, Effect, Entity, Insert, ListOutcome, LiveListState, Message, Model, Retry, Step }
