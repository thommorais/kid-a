import type { Collection, Identified } from '@journ/pb/live'
import { liveList, type Entity, type LiveListQuery, type LiveListState } from '@journ/pb/live-list'
import type { Accessor } from 'solid-js'
import type { Skippable } from './status'
import { createSubscription, listKey, read, type Source } from './subscription'

type CreateLiveListOptions<TEntity> = LiveListQuery<TEntity> & { readonly skip?: boolean }

type LiveListResult<TEntity> = {
	readonly state: Accessor<Skippable<LiveListState<TEntity>>>
	readonly setPage: (page: number) => void
}

type ListInput<TRecord extends Identified, TEntity extends Entity> = {
	readonly collection: Collection<TRecord, TEntity>
	readonly query: LiveListQuery<TEntity>
}

function createLiveList<TRecord extends Identified, TEntity extends Entity>(
	collection: Source<Collection<TRecord, TEntity>>,
	options: Source<CreateLiveListOptions<TEntity>> = {},
): LiveListResult<TEntity> {
	const { state, handle } = createSubscription(
		(): ListInput<TRecord, TEntity> | null => {
			const { skip, ...query } = read(options)
			return skip ? null : { collection: read(collection), query }
		},
		input => [input.collection, ...listKey(input.query)],
		(input, publish: (state: LiveListState<TEntity>) => void) => liveList(input.collection, input.query, publish),
	)
	return { state, setPage: page => handle()?.setPage(page) }
}

export { createLiveList }
export type { CreateLiveListOptions, LiveListResult }
