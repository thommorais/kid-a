import type { Collection } from '@journ/pb/live'
import { type LiveRecordState, liveRecord } from '@journ/pb/live-record'
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Status } from './status'
import { useLiveRecord } from './use-live-record'

vi.mock('@journ/pb/live-record', async importOriginal => ({
	...(await importOriginal<typeof import('@journ/pb/live-record')>()),
	liveRecord: vi.fn(),
}))

type Entity = { readonly id: string }

type Opened = {
	readonly id: string
	readonly emit: (state: LiveRecordState<Entity>) => void
	readonly dispose: () => void
}

const issues = { name: 'issues' } as unknown as Collection<{ id: string }, Entity>

let opened: Opened[] = []

beforeEach(() => {
	opened = []
	vi.mocked(liveRecord).mockImplementation((_collection, id, onChange) => {
		const record: Opened = { id, emit: onChange as Opened['emit'], dispose: vi.fn() }
		opened.push(record)
		onChange({ status: Status.Loading })
		return record
	})
})

const mount = (id: string, skip = false) =>
	renderHook(props => useLiveRecord(issues, props.id, { skip: props.skip }), { initialProps: { id, skip } })

describe('useLiveRecord', () => {
	it('opens the record and reports its states', () => {
		const { result } = mount('a')

		act(() => opened[0]?.emit({ status: Status.Ready, item: { id: 'a' } }))

		expect(opened[0]?.id).toBe('a')
		expect(result.current).toEqual({ status: Status.Ready, item: { id: 'a' } })
	})

	it('opens the new record and disposes the old one when the id changes', () => {
		const { rerender } = mount('a')

		rerender({ id: 'b', skip: false })

		expect(opened.map(record => record.id)).toEqual(['a', 'b'])
		expect(opened[0]?.dispose).toHaveBeenCalledOnce()
	})

	it('stays idle when skipped', () => {
		const { result } = mount('a', true)

		expect(result.current).toEqual({ status: Status.Idle })
		expect(opened).toHaveLength(0)
	})
})
