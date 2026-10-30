import PocketBase from 'pocketbase'
import { describe, expect, it } from 'vitest'
import type { Client, Realtime } from './client'

describe('the client types', () => {
	it('accept a PocketBase client', () => {
		const pocketbase = new PocketBase('http://127.0.0.1:8090')

		const client: Client = pocketbase
		const realtime: Realtime = pocketbase.realtime

		expect([client, realtime]).toHaveLength(2)
	})
})
