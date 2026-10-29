import { describe, expect, it, vi } from 'vitest'
import { type Known, reconcile, updatedOf } from './reconcile'

type Row = { readonly id: string; readonly title: string; readonly updated?: string }

const toEntity = (row: Row) => ({ id: row.id, label: row.title })

describe('reconcile', () => {
	it('maps every record the first time', () => {
		const { items } = reconcile([{ id: 'a', title: 'one', updated: '1' }], toEntity, updatedOf, new Map())

		expect(items).toEqual([{ id: 'a', label: 'one' }])
	})

	it('keeps the entity of a record whose version did not change', () => {
		const first = reconcile([{ id: 'a', title: 'one', updated: '1' }], toEntity, updatedOf, new Map())
		const map = vi.fn(toEntity)

		const second = reconcile([{ id: 'a', title: 'one', updated: '1' }], map, updatedOf, first.known)

		expect(second.items[0]).toBe(first.items[0])
		expect(map).not.toHaveBeenCalled()
	})

	it('maps a record again when its version changed', () => {
		const first = reconcile([{ id: 'a', title: 'one', updated: '1' }], toEntity, updatedOf, new Map())

		const second = reconcile([{ id: 'a', title: 'two', updated: '2' }], toEntity, updatedOf, first.known)

		expect(second.items[0]).toEqual({ id: 'a', label: 'two' })
	})

	it('keeps the entity of a record without a version when the new entity is shallowly equal', () => {
		const first = reconcile([{ id: 'a', title: 'one' }], toEntity, updatedOf, new Map())

		const second = reconcile([{ id: 'a', title: 'one' }], toEntity, updatedOf, first.known)

		expect(second.items[0]).toBe(first.items[0])
	})

	it('takes the new entity of a record without a version when a field changed', () => {
		const first = reconcile([{ id: 'a', title: 'one' }], toEntity, updatedOf, new Map())

		const second = reconcile([{ id: 'a', title: 'two' }], toEntity, updatedOf, first.known)

		expect(second.items[0]).toEqual({ id: 'a', label: 'two' })
	})

	it('takes the new entity when a nested value is a new object, as shallow equality cannot tell', () => {
		const withTags = (row: Row) => ({ id: row.id, tags: [row.title] })
		const first = reconcile([{ id: 'a', title: 'one' }], withTags, updatedOf, new Map())

		const second = reconcile([{ id: 'a', title: 'one' }], withTags, updatedOf, first.known)

		expect(second.items[0]).not.toBe(first.items[0])
	})

	it('forgets records that are no longer read', () => {
		const first = reconcile(
			[
				{ id: 'a', title: 'one', updated: '1' },
				{ id: 'b', title: 'two', updated: '1' },
			],
			toEntity,
			updatedOf,
			new Map(),
		)

		const second = reconcile([{ id: 'b', title: 'two', updated: '1' }], toEntity, updatedOf, first.known)

		expect([...second.known.keys()]).toEqual(['b'])
	})

	it('uses the version reader it is given', () => {
		const known: Known<{ id: string; label: string }> = new Map([
			['a', { version: 'v1', entity: { id: 'a', label: 'kept' } }],
		])

		const { items } = reconcile([{ id: 'a', title: 'one' }], toEntity, () => 'v1', known)

		expect(items[0]).toEqual({ id: 'a', label: 'kept' })
	})
})

describe('updatedOf', () => {
	it('reads the updated field when it is a string', () => {
		expect(updatedOf({ id: 'a', updated: '2024-01-01' })).toBe('2024-01-01')
		expect(updatedOf({ id: 'a' })).toBeUndefined()
	})
})
