import type { Collection } from '@journ/pb/live'
import { type LiveRecordState, liveRecord } from '@journ/pb/live-record'
import { createRoot, createSignal, flush } from 'solid-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createLiveRecord } from './create-live-record'
import { Status } from './status'

vi.mock('@journ/pb/live-record', async importOriginal => ({
	...(await importOriginal<typeof import('@journ/pb/live-record')>()),
	liveRecord: vi.fn(),
}))

type Entity = { readonly id: string }

type Opened = {
	readonly id: string
	readonly options: unknown
	readonly emit: (state: LiveRecordState<Entity>) => void
	readonly dispose: () => void
}

const issues = { name: 'issues' } as unknown as Collection<{ id: string }, Entity>

let opened: Opened[] = []

beforeEach(() => {
	opened = []
	vi.mocked(liveRecord).mockImplementation((_collection, id, onChange, options) => {
		const record: Opened = { id, options, emit: onChange as Opened['emit'], dispose: vi.fn() }
		opened.push(record)
		onChange({ status: Status.Loading })
		return record
	})
})

const mount = (initialId: string, skip = false) => {
	const mounted = createRoot(dispose => {
		const [id, setId] = createSignal(initialId)
		return { record: createLiveRecord(issues, id, { skip }), setId, dispose }
	})
	flush()
	return mounted
}

describe('createLiveRecord', () => {
	it('opens the record and reports its states', () => {
		const { record, dispose } = mount('a')

		opened[0]?.emit({ status: Status.Ready, item: { id: 'a' } })
		flush()

		expect(opened[0]?.id).toBe('a')
		expect(record()).toEqual({ status: Status.Ready, item: { id: 'a' } })
		dispose()
	})

	it('opens the new record and disposes the old one when the id changes', () => {
		const { setId, dispose } = mount('a')

		setId('b')
		flush()

		expect(opened.map(record => record.id)).toEqual(['a', 'b'])
		expect(opened[0]?.dispose).toHaveBeenCalledOnce()
		dispose()
	})

	it('passes only the record options to the record', () => {
		const { dispose } = mount('a')

		expect(opened[0]?.options).toEqual({})
		dispose()
	})

	it('stays idle when skipped', () => {
		const { record, dispose } = mount('a', true)

		expect(record()).toEqual({ status: Status.Idle })
		expect(opened).toHaveLength(0)
		dispose()
	})
})
