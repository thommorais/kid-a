import { describe, expect, it, vi } from 'vitest'
import { createToastStore, type ToastData, type ToastEvent } from './toast-store.js'

const record = (store: ReturnType<typeof createToastStore>) => {
	const events: ToastEvent[] = []
	store.subscribe(event => {
		events.push(event)
	})
	return events
}

const shown = (events: readonly ToastEvent[]): ToastData[] =>
	events.flatMap(event => (event.type === 'show' ? [event.toast] : []))

describe('createToastStore', () => {
	it('shows a message with a generated id and returns that id', () => {
		const store = createToastStore()
		const events = record(store)
		const id = store.toast('Saved')
		expect(shown(events)).toEqual([expect.objectContaining({ id, title: 'Saved', type: undefined, dismissible: true })])
	})

	it('gives each toast a new id', () => {
		const store = createToastStore()
		expect(store.toast('One')).not.toBe(store.toast('Two'))
	})

	it.each(['success', 'info', 'warning', 'error', 'loading'] as const)('shows a %s toast', type => {
		const store = createToastStore()
		const events = record(store)
		store[type]('Done', { description: 'Details' })
		expect(shown(events)[0]).toMatchObject({ type, title: 'Done', description: 'Details' })
	})

	it('updates the toast that has the same id instead of adding one', () => {
		const store = createToastStore()
		const events = record(store)
		const id = store.loading('Uploading', { action: { label: 'Stop', onClick: () => undefined } })
		store.success('Uploaded', { id })
		expect(store.getToasts()).toHaveLength(1)
		expect(store.getToasts()[0]).toMatchObject({ id, type: 'success', title: 'Uploaded', action: { label: 'Stop' } })
		expect(shown(events).at(-1)).toMatchObject({ id, type: 'success', title: 'Uploaded' })
	})

	it('clears the type when a plain message updates a typed toast', () => {
		const store = createToastStore()
		const id = store.loading('Working')
		store.message('Plain', { id })
		expect(store.getToasts()[0]?.type).toBeUndefined()
	})

	it('starts a new toast when the id belongs to a dismissed toast', () => {
		const store = createToastStore()
		const id = store.toast('First', { id: 'job', action: { label: 'Undo', onClick: () => undefined } })
		store.dismiss(id)
		store.toast('Second', { id: 'job' })
		expect(store.getToasts()).toEqual([expect.objectContaining({ id: 'job', title: 'Second' })])
		expect(store.getToasts()[0]?.action).toBeUndefined()
	})

	it('dismisses one toast by id', () => {
		const store = createToastStore()
		const events = record(store)
		const keep = store.toast('Keep')
		const drop = store.toast('Drop')
		expect(store.dismiss(drop)).toBe(drop)
		expect(events.at(-1)).toEqual({ type: 'dismiss', id: drop })
		expect(store.getToasts().map(toast => toast.id)).toEqual([keep])
	})

	it('dismisses every active toast when no id is given', () => {
		const store = createToastStore()
		const events = record(store)
		const first = store.toast('One')
		const second = store.toast('Two')
		store.dismiss()
		expect(events.filter(event => event.type === 'dismiss')).toEqual([
			{ type: 'dismiss', id: first },
			{ type: 'dismiss', id: second },
		])
		expect(store.getToasts()).toEqual([])
	})

	it('keeps dismissed toasts in the history', () => {
		const store = createToastStore()
		const id = store.toast('Gone')
		store.dismiss(id)
		expect(store.getHistory().map(toast => toast.id)).toEqual([id])
	})

	it('drops the oldest dismissed toasts when the history passes 100', () => {
		const store = createToastStore()
		const active = store.toast('Active')
		for (let index = 0; index < 120; index++) store.dismiss(store.toast(`Old ${index}`))
		const history = store.getHistory()
		expect(history).toHaveLength(100)
		expect(history[0]?.id).toBe(active)
		expect(history.at(-1)?.title).toBe('Old 119')
	})

	it('replays active toasts to a late subscriber', () => {
		const store = createToastStore()
		const kept = store.toast('Kept')
		store.dismiss(store.toast('Gone'))
		const events = record(store)
		expect(shown(events).map(toast => toast.id)).toEqual([kept])
	})

	it('stops sending events after unsubscribe', () => {
		const store = createToastStore()
		const listener = vi.fn()
		const unsubscribe = store.subscribe(listener)
		unsubscribe()
		store.toast('Quiet')
		expect(listener).not.toHaveBeenCalled()
	})

	it('renders a custom toast with its own id', () => {
		const store = createToastStore()
		const render = vi.fn((id: string | number) => `custom ${id}`)
		const id = store.custom(render, { id: 'mine' })
		const toast = store.getToasts()[0]
		expect(id).toBe('mine')
		expect(typeof toast?.jsx).toBe('function')
		expect((toast?.jsx as () => unknown)()).toBe('custom mine')
	})

	it('keeps the toaster id so each toaster shows only its own toasts', () => {
		const store = createToastStore()
		store.toast('Side', { toasterId: 'side' })
		expect(store.getToasts()[0]?.toasterId).toBe('side')
	})

	it('respects dismissible false', () => {
		const store = createToastStore()
		store.toast('Pinned', { dismissible: false })
		expect(store.getToasts()[0]?.dismissible).toBe(false)
	})
})

describe('promise', () => {
	it('shows loading, then success with the resolved data', async () => {
		const store = createToastStore()
		const result = store.promise(Promise.resolve(3), {
			loading: 'Saving',
			success: count => `Saved ${count}`,
			description: count => `${count} files`,
		})
		expect(store.getToasts()[0]).toMatchObject({ type: 'loading', title: 'Saving' })
		await expect(result.unwrap()).resolves.toBe(3)
		expect(store.getToasts()).toEqual([
			expect.objectContaining({ id: result.id, type: 'success', title: 'Saved 3', description: '3 files' }),
		])
	})

	it('accepts a function that returns the promise', async () => {
		const store = createToastStore()
		const result = store.promise(() => Promise.resolve('ok'), { loading: 'Wait', success: 'Done' })
		await result.unwrap()
		expect(store.getToasts()[0]?.title).toBe('Done')
	})

	it('shows the error and rejects unwrap when the promise rejects', async () => {
		const store = createToastStore()
		const failure = new Error('offline')
		const result = store.promise(Promise.reject(failure), {
			loading: 'Saving',
			error: (error: unknown) => `Failed: ${(error as Error).message}`,
		})
		await expect(result.unwrap()).rejects.toBe(failure)
		expect(store.getToasts()[0]).toMatchObject({ type: 'error', title: 'Failed: offline' })
	})

	it('treats a resolved Error as a failure', async () => {
		const store = createToastStore()
		const result = store.promise(Promise.resolve(new Error('bad')), { loading: 'Wait', error: 'Broken' })
		await result.unwrap()
		expect(store.getToasts()[0]).toMatchObject({ type: 'error', title: 'Broken' })
	})

	it('treats an HTTP response that is not ok as a failure', async () => {
		const store = createToastStore()
		const response = { ok: false, status: 503 }
		const result = store.promise(Promise.resolve(response), {
			loading: 'Wait',
			error: (error: unknown) => String(error),
		})
		await result.unwrap()
		expect(store.getToasts()[0]).toMatchObject({ type: 'error', title: 'HTTP error! status: 503' })
	})

	it('accepts an extended result with more toast options', async () => {
		const store = createToastStore()
		const result = store.promise(Promise.resolve('x'), {
			loading: 'Wait',
			success: () => ({ message: 'Done', duration: 9000 }),
		})
		await result.unwrap()
		expect(store.getToasts()[0]).toMatchObject({ type: 'success', title: 'Done', duration: 9000 })
	})

	it('dismisses the loading toast when no result message is given', async () => {
		const store = createToastStore()
		const result = store.promise(Promise.resolve('x'), { loading: 'Wait' })
		await result.unwrap()
		expect(store.getToasts()).toEqual([])
	})

	it('runs finally after the promise settles', async () => {
		const store = createToastStore()
		const done = vi.fn()
		const result = store.promise(Promise.resolve('x'), { loading: 'Wait', success: 'Ok', finally: done })
		await result.unwrap()
		await Promise.resolve()
		expect(done).toHaveBeenCalledOnce()
	})

	it('shows nothing and still unwraps when there are no options', async () => {
		const store = createToastStore()
		const result = store.promise(Promise.resolve(7))
		expect(result.id).toBeUndefined()
		await expect(result.unwrap()).resolves.toBe(7)
		expect(store.getToasts()).toEqual([])
	})
})
