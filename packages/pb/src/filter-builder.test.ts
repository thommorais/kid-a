import { describe, expect, it } from 'vitest'
import { filterFor } from './filter-builder'

type Post = {
	title?: string
	views?: number
	published?: boolean
	createdAt?: Date
	tags?: readonly string[]
}

const filter = filterFor<Post>()

describe('filterFor', () => {
	it('binds a single clause to a named param', () => {
		expect(filter([{ field: 'title', comparator: 'eq', value: 'hello' }])).toEqual({
			expr: 'title = {:p0}',
			params: { p0: 'hello' },
		})
	})

	it('joins clauses with &&', () => {
		const result = filter([
			{ field: 'views', comparator: 'gte', value: 10 },
			{ field: 'published', comparator: 'neq', value: false },
		])
		expect(result.expr).toBe('views >= {:p0} && published != {:p1}')
		expect(result.params).toEqual({ p0: 10, p1: false })
	})

	it('expands anyOf into an || group', () => {
		const result = filter([{ field: 'title', comparator: 'anyOf', value: ['a', 'b'] }])
		expect(result.expr).toBe('(title = {:p0} || title = {:p1})')
		expect(result.params).toEqual({ p0: 'a', p1: 'b' })
	})

	it('expands containsAll into an && group', () => {
		const result = filter([{ field: 'tags', comparator: 'containsAll', value: ['x', 'y'] }])
		expect(result.expr).toBe('(tags ~ {:p0} && tags ~ {:p1})')
	})

	it('keeps param keys unique across clauses', () => {
		const result = filter([
			{ field: 'title', comparator: 'anyOf', value: ['a', 'b'] },
			{ field: 'views', comparator: 'lte', value: 3 },
		])
		expect(result.expr).toBe('(title = {:p0} || title = {:p1}) && views <= {:p2}')
		expect(result.params).toEqual({ p0: 'a', p1: 'b', p2: 3 })
	})

	it('serialises dates to ISO strings', () => {
		const createdAt = new Date('2024-01-15T00:00:00.000Z')
		expect(filter([{ field: 'createdAt', comparator: 'gte', value: createdAt }]).params).toEqual({
			p0: '2024-01-15T00:00:00.000Z',
		})
	})

	it('skips undefined, empty strings and empty arrays', () => {
		const result = filter([
			{ field: 'title', comparator: 'eq', value: '' },
			{ field: 'tags', comparator: 'containsAll', value: [] },
			{ field: 'views', comparator: 'gte', value: undefined },
			{ field: 'published', comparator: 'eq', value: true },
		])
		expect(result.expr).toBe('published = {:p0}')
		expect(result.params).toEqual({ p0: true })
	})

	it('returns an empty expression when every clause is empty', () => {
		expect(filter([{ field: 'title', comparator: 'eq', value: undefined }])).toEqual({ expr: '', params: {} })
	})

	it('keeps zero and false, which are not empty', () => {
		const result = filter([
			{ field: 'views', comparator: 'eq', value: 0 },
			{ field: 'published', comparator: 'eq', value: false },
		])
		expect(result.params).toEqual({ p0: 0, p1: false })
	})
})
