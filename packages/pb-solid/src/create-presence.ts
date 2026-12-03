import type { Collection, Identified } from '@journ/pb/live'
import type { LiveListQuery } from '@journ/pb/live-list'
import { livePresence, type LivePresenceOptions, type LivePresenceState, type Present } from '@journ/pb/live-presence'
import type { Accessor } from 'solid-js'
import type { Skippable } from './status'
import { createSubscription, listKey, read, type Source } from './subscription'

type CreatePresenceOptions<TEntity> = LiveListQuery<TEntity> & LivePresenceOptions & { readonly skip?: boolean }

type PresenceResult<TEntity> = {
	readonly state: Accessor<Skippable<LivePresenceState<TEntity>>>
	readonly setPage: (page: number) => void
}

type PresenceInput<TRecord extends Identified, TEntity extends Present> = {
	readonly collection: Collection<TRecord, TEntity>
	readonly query: LiveListQuery<TEntity>
	readonly settings: Omit<LivePresenceOptions, 'beat' | 'leave'>
}

function createPresence<TRecord extends Identified, TEntity extends Present>(
	collection: Source<Collection<TRecord, TEntity>>,
	options: Source<CreatePresenceOptions<TEntity>>,
): PresenceResult<TEntity> {
	const { state, handle } = createSubscription(
		(): PresenceInput<TRecord, TEntity> | null => {
			const { skip, beat: _beat, leave: _leave, every, staleAfter, visibility, ...query } = read(options)
			if (skip) return null
			const settings = {
				...(every !== undefined && { every }),
				...(staleAfter !== undefined && { staleAfter }),
				...(visibility && { visibility }),
			}
			return { collection: read(collection), query, settings }
		},
		({ collection, query, settings }) => [
			collection,
			...listKey(query),
			settings.every,
			settings.staleAfter,
			settings.visibility,
		],
		({ collection, query, settings }, publish: (state: LivePresenceState<TEntity>) => void) =>
			livePresence(
				collection,
				query,
				{ ...settings, beat: () => read(options).beat(), leave: () => read(options).leave() },
				publish,
			),
	)
	return { state, setPage: page => handle()?.setPage(page) }
}

export { createPresence }
export type { CreatePresenceOptions, PresenceResult }
