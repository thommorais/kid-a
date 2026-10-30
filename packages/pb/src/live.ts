import type { Client } from './client'
import { type Connection, createConnection } from './connection'
import type { Entity, Retry } from './live-list-model'
import type { Identified } from './reconcile'

type Live = {
	readonly client: Client
	readonly connection: Connection
	readonly retry: Retry
}

type LiveConfig = {
	readonly retry?: Retry
}

type CollectionConfig<TRecord extends Identified, TEntity extends Entity> = {
	readonly map: (record: TRecord) => TEntity
	readonly expand?: string
	readonly version?: (record: TRecord) => unknown
}

type Collection<TRecord extends Identified, TEntity extends Entity> = CollectionConfig<TRecord, TEntity> & {
	readonly live: Live
	readonly name: string
}

const DEFAULT_RETRY: Retry = { retries: 3, delay: 1000 }

const createLive = (client: Client, { retry = DEFAULT_RETRY }: LiveConfig = {}): Live => ({
	client,
	connection: createConnection(client.realtime),
	retry,
})

const collection = <TRecord extends Identified, TEntity extends Entity>(
	live: Live,
	name: string,
	config: CollectionConfig<TRecord, TEntity>,
): Collection<TRecord, TEntity> => ({ live, name, ...config })

export { collection, createLive }
export type { Collection, CollectionConfig, Identified, Live, LiveConfig, Retry }
