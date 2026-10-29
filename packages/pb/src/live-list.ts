import { tryCatch } from '@journ/fitter-happier/try-catch'
import { type RequestOptions, Topic, type Unsubscribe } from './client'
import type { AnyFilter } from './filter-builder'
import type { Collection } from './live'
import {
	type Effect,
	EffectType,
	type Entity,
	initial,
	type Insert,
	type LiveListState,
	type Message,
	MessageType,
	type Model,
	type Retry,
	Status,
	update,
} from './live-list-model'
import { type Identified, updatedOf } from './reconcile'

type LiveListQuery<TEntity> = {
	readonly filter?: AnyFilter
	readonly sort?: string
	readonly page?: number
	readonly perPage?: number
	readonly insert?: Insert<TEntity>
	readonly retry?: Retry
}

type LiveList = {
	readonly setPage: (page: number) => void
	readonly dispose: () => void
}

const FIRST_PAGE = 1

const DEFAULT_PER_PAGE = 30

let lists = 0

const nextRequestKey = (): string => {
	lists += 1
	return `journ-pb-list-${lists}`
}

const noop = () => {}

const listOptions = (
	query: string,
	sort: string | undefined,
	expand: string | undefined,
	requestKey: string,
): RequestOptions => ({
	...(query && { filter: query }),
	...(sort && { sort }),
	...(expand && { expand }),
	requestKey,
})

const subscribeOptions = (query: string, expand: string | undefined): RequestOptions | undefined =>
	query || expand ? { ...(query && { filter: query }), ...(expand && { expand }) } : undefined

const liveList = <TRecord extends Identified, TEntity extends Entity>(
	{ live, name, map, expand, version = updatedOf }: Collection<TRecord, TEntity>,
	{ filter, sort, page = FIRST_PAGE, perPage = DEFAULT_PER_PAGE, insert, retry = live.retry }: LiveListQuery<TEntity>,
	onChange: (state: LiveListState<TEntity>) => void,
): LiveList => {
	const { client, connection } = live
	const query = filter?.expr ? client.filter(filter.expr, filter.params) : ''
	const options = listOptions(query, sort, expand, nextRequestKey())
	const step = update<TRecord, TEntity>({ map, version, retry, ...(insert && { insert }) })
	let model: Model<TEntity> = initial<TEntity>(page)
	let timer: ReturnType<typeof setTimeout> | undefined
	let disposed = false

	const send = (message: Message<TRecord>) => {
		if (disposed) return

		const [next, effects] = step(model, message)
		model = next
		for (const effect of effects) perform(effect)
	}

	const perform = (effect: Effect<TEntity>) => {
		switch (effect.type) {
			case EffectType.Read:
				void tryCatch(client.collection(name).getList<TRecord>(effect.page, perPage, options)).then(result =>
					send({ type: MessageType.Loaded, read: effect.read, result }),
				)
				return
			case EffectType.Emit:
				onChange(effect.state)
				return
			case EffectType.ScheduleRetry:
				clearTimeout(timer)
				timer = setTimeout(() => send({ type: MessageType.Refresh }), effect.delay)
				return
			case EffectType.CancelRetry:
				clearTimeout(timer)
				return
		}
	}

	const stopReconnects = connection.onReconnect(() => send({ type: MessageType.Refresh }))

	const opened: Promise<Unsubscribe | undefined> = client
		.collection(name)
		.subscribe<TRecord>(
			Topic.AllRecords,
			event => send({ type: MessageType.Event, event }),
			subscribeOptions(query, expand),
		)
		.then(unsubscribe => {
			send({ type: MessageType.Refresh })
			return unsubscribe
		})
		.catch(() => undefined)

	send({ type: MessageType.Started })

	return {
		setPage: next => send({ type: MessageType.PageSet, page: next }),
		dispose: () => {
			if (disposed) return

			disposed = true
			clearTimeout(timer)
			stopReconnects()
			void opened.then(unsubscribe => unsubscribe?.()).catch(noop)
		},
	}
}

export { liveList, Status }
export type { Entity, Insert, LiveList, LiveListQuery, LiveListState }
