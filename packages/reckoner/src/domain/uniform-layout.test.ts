import { describe, expect, it } from 'vitest'
import { packUniforms } from './uniform-layout'

describe('packUniforms', () => {
	it('packs scalars and vec2s in layout order with WGSL alignment', () => {
		const packed = packUniforms(['a', 'b', 'c', 'd'], { a: 1, b: [2, 3], c: 4, d: [5, 6] })

		expect([...packed]).toEqual([1, 0, 2, 3, 4, 0, 5, 6])
	})

	it('pads the buffer to 16 bytes', () => {
		expect(packUniforms(['a'], { a: 1 }).length).toBe(4)
		expect(packUniforms(['a', 'b', 'c', 'd', 'e'], { a: 1, b: 2, c: 3, d: 4, e: 5 }).length).toBe(8)
	})

	it('ignores values the layout does not list', () => {
		expect([...packUniforms(['a'], { a: 7, extra: 9 })]).toEqual([7, 0, 0, 0])
	})

	it('fails loudly when a listed uniform has no value', () => {
		expect(() => packUniforms(['a', 'missing'], { a: 1 })).toThrow('Uniform missing has no value')
	})
})
