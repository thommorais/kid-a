import type { Collection, Identified } from '@journ/pb/live'
import type { Entity } from '@journ/pb/live-list'
import { type LiveRecordOptions, type LiveRecordState, liveRecord } from '@journ/pb/live-record'
import type { Skippable } from './status'
import { useLive } from './use-live'

type UseLiveRecordOptions = LiveRecordOptions & {
	readonly skip?: boolean
}

const useLiveRecord = <TRecord extends Identified, TEntity extends Entity>(
	collection: Collection<TRecord, TEntity>,
	id: string,
	{ skip = false, ...options }: UseLiveRecordOptions = {},
): Skippable<LiveRecordState<TEntity>> =>
	useLive(
		(onChange: (state: LiveRecordState<TEntity>) => void) => liveRecord(collection, id, onChange, options),
		collection,
		JSON.stringify([id, options.retry?.retries, options.retry?.delay]),
		skip,
	).state

export { useLiveRecord }
export type { UseLiveRecordOptions }
