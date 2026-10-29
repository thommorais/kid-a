import type { Collection, Retry } from './live'
import { type Entity, type LiveListState, liveList, Status } from './live-list'
import type { Identified } from './reconcile'

type LiveRecordState<TEntity> =
	| Exclude<LiveListState<TEntity>, { readonly status: typeof Status.Ready }>
	| { readonly status: typeof Status.Ready; readonly item: TEntity | undefined }

type LiveRecordOptions = {
	readonly retry?: Retry
}

type LiveRecord = {
	readonly dispose: () => void
}

const toRecordState = <TEntity>(state: LiveListState<TEntity>): LiveRecordState<TEntity> =>
	state.status === Status.Ready ? { status: Status.Ready, item: state.items[0] } : state

const liveRecord = <TRecord extends Identified, TEntity extends Entity>(
	collection: Collection<TRecord, TEntity>,
	id: string,
	onChange: (state: LiveRecordState<TEntity>) => void,
	{ retry }: LiveRecordOptions = {},
): LiveRecord => {
	const { dispose } = liveList(
		collection,
		{ filter: { expr: 'id = {:id}', params: { id } }, perPage: 1, ...(retry && { retry }) },
		state => onChange(toRecordState(state)),
	)

	return { dispose }
}

export { liveRecord, Status }
export type { LiveRecord, LiveRecordOptions, LiveRecordState }
