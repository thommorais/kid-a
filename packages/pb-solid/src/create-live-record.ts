import type { Collection, Identified } from '@journ/pb/live'
import type { Entity } from '@journ/pb/live-list'
import { liveRecord, type LiveRecordOptions, type LiveRecordState } from '@journ/pb/live-record'
import type { Accessor } from 'solid-js'
import type { Skippable } from './status'
import { createSubscription, read, type Source } from './subscription'

type CreateLiveRecordOptions = LiveRecordOptions & { readonly skip?: boolean }

type RecordInput<TRecord extends Identified, TEntity extends Entity> = {
	readonly collection: Collection<TRecord, TEntity>
	readonly id: string
	readonly options: LiveRecordOptions
}

function createLiveRecord<TRecord extends Identified, TEntity extends Entity>(
	collection: Source<Collection<TRecord, TEntity>>,
	id: Source<string>,
	options: Source<CreateLiveRecordOptions> = {},
): Accessor<Skippable<LiveRecordState<TEntity>>> {
	return createSubscription(
		(): RecordInput<TRecord, TEntity> | null => {
			const { skip, ...rest } = read(options)
			return skip ? null : { collection: read(collection), id: read(id), options: rest }
		},
		input => [input.collection, input.id, input.options.retry?.retries, input.options.retry?.delay],
		(input, publish: (state: LiveRecordState<TEntity>) => void) =>
			liveRecord(input.collection, input.id, publish, input.options),
	).state
}

export { createLiveRecord }
export type { CreateLiveRecordOptions }
