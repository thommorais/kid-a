import type { Collection } from './live'
import { type Entity, type LiveList, type LiveListQuery, type LiveListState, liveList, Status } from './live-list'
import type { Identified } from './reconcile'

type Present = Entity & { readonly seenAt: Date }

type Visibility = {
	readonly visible: () => boolean
	readonly onChange: (listener: (visible: boolean) => void) => () => void
	readonly onLeave: (listener: () => void) => () => void
}

type LivePresenceOptions = {
	readonly beat: () => Promise<unknown>
	readonly leave: () => void
	readonly every?: number
	readonly staleAfter?: number
	readonly visibility?: Visibility
}

type LivePresenceState<TEntity> = LiveListState<TEntity>

const DEFAULT_EVERY = 10_000

const DEFAULT_STALE_AFTER = 30_000

const alwaysVisible: Visibility = {
	visible: () => true,
	onChange: () => () => {},
	onLeave: () => () => {},
}

const noop = () => {}

const present = <TEntity extends Present>(
	state: LiveListState<TEntity>,
	now: Date,
	staleAfter: number,
): LivePresenceState<TEntity> => {
	if (state.status !== Status.Ready) return state

	const items = state.items.filter(item => now.getTime() - item.seenAt.getTime() < staleAfter)

	return items.length === state.items.length ? state : { ...state, items, totalItems: items.length }
}

const sameState = <TEntity>(current: LivePresenceState<TEntity>, next: LivePresenceState<TEntity>): boolean =>
	current === next ||
	(current.status === Status.Ready &&
		next.status === Status.Ready &&
		current.totalItems === next.totalItems &&
		current.items.length === next.items.length &&
		current.items.every((item, at) => item === next.items[at]))

const livePresence = <TRecord extends Identified, TEntity extends Present>(
	collection: Collection<TRecord, TEntity>,
	query: LiveListQuery<TEntity>,
	{
		beat,
		leave,
		every = DEFAULT_EVERY,
		staleAfter = DEFAULT_STALE_AFTER,
		visibility = alwaysVisible,
	}: LivePresenceOptions,
	onChange: (state: LivePresenceState<TEntity>) => void,
): LiveList => {
	let latest: LiveListState<TEntity> = { status: Status.Loading }
	let reported: LivePresenceState<TEntity> | undefined

	const report = () => {
		const next = present(latest, new Date(), staleAfter)
		if (reported && sameState(reported, next)) return

		reported = next
		onChange(next)
	}

	const announce = () => {
		if (visibility.visible()) void beat().catch(noop)
	}

	const list = liveList(collection, query, state => {
		latest = state
		report()
	})

	const timer = setInterval(() => {
		report()
		announce()
	}, every)

	const stopChanges = visibility.onChange(visible => (visible ? announce() : leave()))
	const stopLeaves = visibility.onLeave(leave)

	announce()

	return {
		setPage: list.setPage,
		dispose: () => {
			clearInterval(timer)
			stopChanges()
			stopLeaves()
			list.dispose()
			leave()
		},
	}
}

export { livePresence, present }
export type { LivePresenceOptions, LivePresenceState, Present, Visibility }
