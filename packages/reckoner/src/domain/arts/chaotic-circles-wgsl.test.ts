import { describe, expect, it } from 'vitest'
import { chaoticCircles } from './chaotic-circles'
import { chaoticCirclesWgsl } from './chaotic-circles-wgsl'

const { code, layout } = chaoticCirclesWgsl.shader

describe('chaotic circles WGSL art', () => {
	it('has a vertex and a fragment entry point with the names the pipeline expects', () => {
		expect(code).toMatch(/@vertex\s+fn vs\(/)
		expect(code).toMatch(/@fragment\s+fn fs\(/)
	})

	it('declares every layout field in the uniform struct, in layout order', () => {
		const struct = code.match(/struct Uniforms \{([^}]*)\}/)?.[1] ?? ''
		const fields = [...struct.matchAll(/(\w+):/g)].map(match => match[1])

		expect(fields).toEqual(layout)
	})

	it('leaves no unresolved template', () => {
		expect(code).not.toContain('${')
	})

	it('gives every layout field a value, built in or from the art', () => {
		const given = Object.keys(chaoticCirclesWgsl.uniforms(chaoticCirclesWgsl.defaults))
		const builtIn = ['resolution', 'time', 'pointer']

		expect(layout.every(name => given.includes(name) || builtIn.includes(name))).toBe(true)
	})

	it('draws the same circles as the WebGL art', () => {
		expect(chaoticCirclesWgsl.draw(chaoticCirclesWgsl.defaults)).toEqual(chaoticCircles.draw(chaoticCircles.defaults))
		expect(chaoticCirclesWgsl.uniforms(chaoticCirclesWgsl.defaults)).toEqual(
			chaoticCircles.uniforms(chaoticCircles.defaults),
		)
	})
})
