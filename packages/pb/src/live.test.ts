import { describe, expect, it, vi } from 'vitest'
import { ConnectionStatus } from './connection'
import { collection, createLive } from './live'
import { createFakeClient, type Row } from './test/fake-client'

describe('createLive', () => {
	it('opens one connection for the client', () => {
		const fake = createFakeClient()
		const live = createLive(fake.client)

		expect(live.client).toBe(fake.client)
		expect(live.connection.status()).toBe(ConnectionStatus.Connecting)

		fake.connect()

		expect(live.connection.status()).toBe(ConnectionStatus.Connected)
	})

	it('tells reconnect listeners about connects after the first', () => {
		const fake = createFakeClient()
		const listener = vi.fn()
		createLive(fake.client).connection.onReconnect(listener)

		fake.connect()
		fake.connect()

		expect(listener).toHaveBeenCalledOnce()
	})

	it('retries three times from one second by default', () => {
		expect(createLive(createFakeClient().client).retry).toEqual({ retries: 3, delay: 1000 })
	})

	it('takes its own retry defaults', () => {
		expect(createLive(createFakeClient().client, { retry: { retries: 0, delay: 50 } }).retry).toEqual({
			retries: 0,
			delay: 50,
		})
	})
})

describe('collection', () => {
	it('binds a collection name, a map and an expand to the live client', () => {
		const live = createLive(createFakeClient().client)
		const map = (row: Row) => ({ id: row.id, label: row.title })

		expect(collection(live, 'issues', { map, expand: 'author' })).toEqual({
			live,
			name: 'issues',
			map,
			expand: 'author',
		})
	})
})
