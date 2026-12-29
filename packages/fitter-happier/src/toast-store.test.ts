import { describe, expect, it } from 'vitest'
import { createToastStore } from './toast-store'

describe('toast store', () => {
	it('generates IDs around caller-supplied numeric IDs', () => {
		const store = createToastStore()
		store('First', { id: 1 })
		expect(store('Second')).not.toBe(1)
		expect(store.getToasts()).toHaveLength(2)
	})
	it('does not reopen a dismissed loading toast or overwrite a newer message', async () => {
		const store = createToastStore()
		const job = store.promise(Promise.resolve('file'), { loading: 'Saving', success: 'Saved' })
		store.dismiss(job.id)
		const other = store.promise(Promise.resolve('job'), { loading: 'Loading', success: 'Done' })
		store('Replaced', { id: other.id })
		await Promise.all([job.unwrap(), other.unwrap()])
		expect(store.getToasts().map(item => item.title)).toEqual(['Replaced'])
	})
	it('keeps options on promise results without loading messages', async () => {
		const store = createToastStore()
		await store.promise(Promise.resolve(1), { id: 'a', toasterId: 'jobs', duration: 1600, success: 'Saved' }).unwrap()
		expect(store.getToasts()[0]).toMatchObject({ id: 'a', toasterId: 'jobs', duration: 1600, title: 'Saved' })
	})
})
