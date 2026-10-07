import { describe, expect, it } from 'vitest'
import { all, fail, ok } from './result.ts'

describe('all', () => {
	it('gathers the values when every result is ok', () => {
		expect(all([ok(1), ok(2)])).toEqual(ok([1, 2]))
	})

	it('returns the first failure', () => {
		expect(all([ok(1), fail('first'), fail('second')])).toEqual(fail('first'))
	})
})
