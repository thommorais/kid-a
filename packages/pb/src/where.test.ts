import { describe, expect, it } from 'vitest'
import { Comparator } from './filter-builder'
import { collection, createLive } from './live'
import { createFakeClient } from './test/fake-client'
import { where } from './where'

type IssueRecord = {
	readonly id: string
	readonly title: string
	readonly points: number
	readonly done: boolean
	readonly tags: readonly string[]
	readonly expand?: { readonly author: { readonly id: string } }
}

const issues = collection(createLive(createFakeClient().client), 'issues', {
	map: (record: IssueRecord) => ({ id: record.id, title: record.title }),
})

describe('where', () => {
	it('builds a filter over the fields of the record', () => {
		expect(
			where(issues, [
				{ field: 'title', comparator: Comparator.Contains, value: 'bug' },
				{ field: 'points', comparator: Comparator.Gte, value: 3 },
				{ field: 'tags', comparator: Comparator.AnyOf, value: ['a', 'b'] },
			]),
		).toEqual({
			expr: 'title ~ {:p0} && points >= {:p1} && (tags = {:p2} || tags = {:p3})',
			params: { p0: 'bug', p1: 3, p2: 'a', p3: 'b' },
		})
	})

	it('skips empty values', () => {
		expect(where(issues, [{ field: 'done', comparator: Comparator.Eq, value: undefined }])).toEqual({
			expr: '',
			params: {},
		})
	})

	it('accepts only filterable fields with values of their type', () => {
		// @ts-expect-error expand is not a filterable field
		where(issues, [{ field: 'expand', comparator: Comparator.Eq, value: 'x' }])
		// @ts-expect-error unknown is not a field of the record
		where(issues, [{ field: 'unknown', comparator: Comparator.Eq, value: 'x' }])
		// @ts-expect-error points takes a number
		where(issues, [{ field: 'points', comparator: Comparator.Eq, value: 'three' }])

		expect(true).toBe(true)
	})
})
