import type { Client, ListResult, RecordEvent, RequestOptions } from '../client'

type Row = { readonly id: string; readonly title: string; readonly updated?: string }

type Read = {
	readonly collection: string
	readonly page: number
	readonly perPage: number
	readonly options: RequestOptions | undefined
	readonly resolve: (rows: readonly Row[], totals?: Partial<ListResult<Row>>) => void
	readonly fail: (error: Error) => void
	readonly abort: () => void
	settled: boolean
}

type Subscription = {
	readonly collection: string
	readonly topic: string
	readonly options: RequestOptions | undefined
	readonly emit: (action: string, record: Row) => void
	closed: boolean
}

const createFakeClient = () => {
	const reads: Read[] = []
	const subscriptions: Subscription[] = []
	const connectHandlers: (() => void)[] = []
	let connects = 0

	const client = {
		filter: (expr: string, params?: Record<string, unknown>) => `${expr} ${JSON.stringify(params ?? {})}`,
		realtime: {
			onDisconnect: undefined as ((subscriptions: string[]) => void) | undefined,
			subscribe: async (_topic: string, handler: () => void) => {
				connectHandlers.push(handler)
			},
		},
		collection: (collection: string) => ({
			getList: <T>(page: number, perPage: number, options?: RequestOptions) =>
				new Promise<ListResult<T>>((resolve, reject) => {
					const read: Read = {
						collection,
						page,
						perPage,
						options,
						settled: false,
						resolve: (rows, totals) => {
							read.settled = true
							resolve({
								page,
								perPage,
								totalItems: rows.length,
								totalPages: 1,
								items: rows as unknown as readonly T[],
								...totals,
							} as ListResult<T>)
						},
						fail: error => {
							read.settled = true
							reject(error)
						},
						abort: () => read.fail(Object.assign(new Error('The request was aborted'), { isAbort: true })),
					}

					reads.push(read)
				}),
			subscribe: async <T>(topic: string, handler: (event: RecordEvent<T>) => void, options?: RequestOptions) => {
				const subscription: Subscription = {
					collection,
					topic,
					options,
					closed: false,
					emit: (action, record) => {
						if (!subscription.closed) handler({ action, record: record as unknown as T })
					},
				}

				subscriptions.push(subscription)

				return async () => {
					subscription.closed = true
				}
			},
		}),
	} satisfies Client

	const connect = () => {
		connects += 1
		for (const handler of connectHandlers) handler()
	}

	return {
		client,
		reads,
		subscriptions,
		pending: () => reads.filter(read => !read.settled),
		open: () => subscriptions.filter(subscription => !subscription.closed),
		emit: (action: string, record: Row) => {
			for (const subscription of subscriptions) subscription.emit(action, record)
		},
		connect,
		reconnect: () => {
			if (connects === 0) connect()
			connect()
		},
		disconnect: () => client.realtime.onDisconnect?.([]),
	}
}

export { createFakeClient }
export type { Row }
