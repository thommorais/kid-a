import type { Collection, Identified } from '@journ/pb/live'
import { type Entity, type LiveListQuery, type LiveListState, liveList } from '@journ/pb/live-list'
import { useCallback } from 'react'
import type { Skippable } from './status'
import { useLive } from './use-live'

type UseLiveListOptions<TEntity> = LiveListQuery<TEntity> & {
	readonly skip?: boolean
}

type UseLiveList<TEntity> = {
	readonly state: Skippable<LiveListState<TEntity>>
	readonly setPage: (page: number) => void
}

const queryKey = <TEntity>({ filter, sort, page, perPage, retry }: LiveListQuery<TEntity>): string =>
	JSON.stringify([filter?.expr, filter?.params, sort, page, perPage, retry?.retries, retry?.delay])

const useLiveList = <TRecord extends Identified, TEntity extends Entity>(
	collection: Collection<TRecord, TEntity>,
	{ skip = false, ...query }: UseLiveListOptions<TEntity> = {},
): UseLiveList<TEntity> => {
	const { state, handle } = useLive(
		(onChange: (state: LiveListState<TEntity>) => void) => liveList(collection, query, onChange),
		collection,
		queryKey(query),
		skip,
	)

	const setPage = useCallback((page: number) => handle.current?.setPage(page), [handle])

	return { state, setPage }
}

export { useLiveList }
export type { UseLiveList, UseLiveListOptions }
