import { afterEach, describe, expect, it, vi } from 'vitest'
import { createClient, requestKeyOf } from './create-client'

type Pending = { readonly url: string; readonly respond: () => void }

const stubFetch = () => {
	const pending: Pending[] = []

	vi.stubGlobal(
		'fetch',
		(url: string, init: RequestInit) =>
			new Promise<Response>((resolve, reject) => {
				init.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
				pending.push({
					url,
					respond: () =>
						resolve(
							new Response(JSON.stringify({ page: 1, perPage: 30, totalItems: 0, totalPages: 0, items: [] }), {
								status: 200,
								headers: { 'content-type': 'application/json' },
							}),
						),
				})
			}),
	)

	return {
		respondAll: () => {
			for (const request of pending.splice(0)) request.respond()
		},
	}
}

const settle = (requests: readonly Promise<unknown>[]) => {
	const outcomes = Promise.allSettled(requests)
	return outcomes.then(results => results.map(result => result.status))
}

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('requestKeyOf', () => {
	it('keys a request by method, path and sorted query', () => {
		expect(requestKeyOf('/api/x', { method: 'GET', query: { sort: '-created', filter: 'a = 1' } })).toBe(
			'GET /api/x?filter="a = 1"&sort="-created"',
		)
	})

	it('includes options the SDK sends as query params, such as filter and sort', () => {
		expect(requestKeyOf('/api/x', { filter: 'a = 1', sort: '-created', query: { page: 1 } })).toBe(
			'GET /api/x?filter="a = 1"&page=1&sort="-created"',
		)
	})

	it('reads GET and no query by default', () => {
		expect(requestKeyOf('/api/x', {})).toBe('GET /api/x')
	})
})

describe('createClient', () => {
	it('lets reads with different queries run side by side', async () => {
		const fetch = stubFetch()
		const client = createClient({ baseUrl: 'http://pb.test' })

		const outcomes = settle([
			client.collection('issues').getList(1, 30, { filter: 'status = "open"' }),
			client.collection('issues').getList(1, 30, { filter: 'status = "closed"' }),
		])
		await Promise.resolve()
		fetch.respondAll()

		expect(await outcomes).toEqual(['fulfilled', 'fulfilled'])
	})

	it('still cancels an identical read that is replaced', async () => {
		const fetch = stubFetch()
		const client = createClient({ baseUrl: 'http://pb.test' })

		const outcomes = settle([
			client.collection('issues').getList(1, 30, { filter: 'status = "open"' }),
			client.collection('issues').getList(1, 30, { filter: 'status = "open"' }),
		])
		await Promise.resolve()
		fetch.respondAll()

		expect(await outcomes).toEqual(['rejected', 'fulfilled'])
	})

	it('keeps a request key given by the caller', async () => {
		const fetch = stubFetch()
		const client = createClient({ baseUrl: 'http://pb.test' })

		const outcomes = settle([
			client.collection('issues').getList(1, 30, { filter: 'a', requestKey: 'same' }),
			client.collection('issues').getList(1, 30, { filter: 'b', requestKey: 'same' }),
		])
		await Promise.resolve()
		fetch.respondAll()

		expect(await outcomes).toEqual(['rejected', 'fulfilled'])
	})

	it('leaves a request alone when it opts out with $autoCancel or $cancelKey', async () => {
		const fetch = stubFetch()
		const client = createClient({ baseUrl: 'http://pb.test' })

		const outcomes = settle([
			client.collection('issues').getList(1, 30, { filter: 'a', $autoCancel: false }),
			client.collection('issues').getList(1, 30, { filter: 'a', $autoCancel: false }),
			client.collection('issues').getList(1, 30, { filter: 'b', $cancelKey: 'shared' }),
			client.collection('issues').getList(1, 30, { filter: 'c', $cancelKey: 'shared' }),
		])
		await Promise.resolve()
		fetch.respondAll()

		expect(await outcomes).toEqual(['fulfilled', 'fulfilled', 'rejected', 'fulfilled'])
	})

	it('turns auto-cancellation off when asked', async () => {
		const fetch = stubFetch()
		const client = createClient({ baseUrl: 'http://pb.test', autoCancellation: false })

		const outcomes = settle([
			client.collection('issues').getList(1, 30, { filter: 'a' }),
			client.collection('issues').getList(1, 30, { filter: 'a' }),
		])
		await Promise.resolve()
		fetch.respondAll()

		expect(await outcomes).toEqual(['fulfilled', 'fulfilled'])
	})
})

describe('createClient auth storage', () => {
	const stubLocalStorage = () => {
		const storage = new Map<string, string>()
		vi.stubGlobal('window', {
			localStorage: {
				getItem: (key: string) => storage.get(key) ?? null,
				setItem: (key: string, value: string) => storage.set(key, value),
				removeItem: (key: string) => storage.delete(key),
			},
		})
		return storage
	}

	it('keeps the session under the key the caller gives', () => {
		const storage = stubLocalStorage()
		const client = createClient({ baseUrl: 'http://pb.test', authStorageKey: 'app_auth' })

		client.authStore.save('token', null)

		expect([...storage.keys()]).toEqual(['app_auth'])
	})

	it('falls back to the PocketBase default key', () => {
		const storage = stubLocalStorage()
		const client = createClient({ baseUrl: 'http://pb.test' })

		client.authStore.save('token', null)

		expect([...storage.keys()]).toEqual(['pocketbase_auth'])
	})
})
