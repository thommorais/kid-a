const RecordAction = {
	Create: 'create',
	Update: 'update',
	Delete: 'delete',
} as const

type RecordAction = (typeof RecordAction)[keyof typeof RecordAction]

const recordActions: ReadonlySet<string> = new Set(Object.values(RecordAction))

const isRecordAction = (action: string): action is RecordAction => recordActions.has(action)

const Topic = {
	AllRecords: '*',
	Connect: 'PB_CONNECT',
} as const

type Topic = (typeof Topic)[keyof typeof Topic]

type Unsubscribe = () => Promise<void>

type RequestOptions = Record<string, unknown>

type ListResult<TRecord> = {
	readonly page: number
	readonly perPage: number
	readonly totalItems: number
	readonly totalPages: number
	readonly items: readonly TRecord[]
}

type RecordEvent<TRecord> = {
	readonly action: string
	readonly record: TRecord
}

type CollectionService = {
	readonly getList: <T>(page: number, perPage: number, options?: RequestOptions) => Promise<ListResult<T>>
	readonly subscribe: <T>(
		topic: string,
		handler: (event: RecordEvent<T>) => void,
		options?: RequestOptions,
	) => Promise<Unsubscribe>
}

type Client = {
	readonly filter: (expr: string, params?: Record<string, unknown>) => string
	readonly collection: (name: string) => CollectionService
	readonly realtime: Realtime
}

type Realtime = {
	readonly subscribe: (topic: string, handler: () => void) => Promise<unknown>
	onDisconnect?: ((subscriptions: string[]) => void) | undefined
}

export { isRecordAction, RecordAction, Topic }
export type { Client, CollectionService, ListResult, Realtime, RecordEvent, RequestOptions, Unsubscribe }
