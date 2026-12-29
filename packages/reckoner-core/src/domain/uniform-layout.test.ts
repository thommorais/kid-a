import { describe, expect, it } from 'vitest'
import type { Uniforms } from './shader'
import { createUniformWriter } from './uniform-layout'

const packUniforms = (layout: readonly string[], values: Uniforms) => createUniformWriter(layout, values)(values)

describe('createUniformWriter', () => {
	it('reuses the same packed array for updated scalars and vectors', () => {
		const initial = { time: 0, pointer: [0, 0] } as const
		const write = createUniformWriter(['time', 'pointer'], initial)
		const packed = write(initial)
		expect(write({ time: 3, pointer: [8, 4] })).toBe(packed)
		expect([...packed]).toEqual([3, 0, 8, 4])
	})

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
