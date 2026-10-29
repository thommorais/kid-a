import type { Collection, Identified } from '@journ/pb/live'
import type { LiveListQuery } from '@journ/pb/live-list'
import { type LivePresenceOptions, type LivePresenceState, livePresence, type Present } from '@journ/pb/live-presence'
import { useCallback, useEffectEvent } from 'react'
import type { Skippable } from './status'
import { useLive } from './use-live'

type UsePresenceOptions<TEntity> = LiveListQuery<TEntity> &
	LivePresenceOptions & {
		readonly skip?: boolean
	}

type UsePresence<TEntity> = {
	readonly state: Skippable<LivePresenceState<TEntity>>
	readonly setPage: (page: number) => void
}

const usePresence = <TRecord extends Identified, TEntity extends Present>(
	collection: Collection<TRecord, TEntity>,
	{ skip = false, beat, leave, every, staleAfter, visibility, ...query }: UsePresenceOptions<TEntity>,
): UsePresence<TEntity> => {
	const beatLatest = useEffectEvent(beat)
	const leaveLatest = useEffectEvent(leave)

	const { state, handle } = useLive(
		(onChange: (state: LivePresenceState<TEntity>) => void) =>
			livePresence(
				collection,
				query,
				{
					beat: () => beatLatest(),
					leave: () => leaveLatest(),
					...(every !== undefined && { every }),
					...(staleAfter !== undefined && { staleAfter }),
					...(visibility && { visibility }),
				},
				onChange,
			),
		collection,
		JSON.stringify([
			query.filter?.expr,
			query.filter?.params,
			query.sort,
			query.page,
			query.perPage,
			every,
			staleAfter,
		]),
		skip,
	)

	const setPage = useCallback((page: number) => handle.current?.setPage(page), [handle])

	return { state, setPage }
}

export { usePresence }
export type { UsePresence, UsePresenceOptions }
