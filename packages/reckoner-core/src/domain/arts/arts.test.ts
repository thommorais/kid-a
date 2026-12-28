import { describe, expect, it } from 'vitest'
import type { Art, ArtSettings } from '../art'
import { chaoticCircles } from './chaotic-circles'
import { meshWave } from './mesh-wave'
import { molnarInterruptions } from './molnar-interruptions'
import { noiseCircle } from './noise-circle'
import { orrery } from './orrery'
import { sticks } from './sticks'
import { topographic } from './topographic'
import { triangles } from './triangles'

const sample = <Settings extends ArtSettings>(art: Art<Settings>) => ({
	name: art.name,
	shader: art.shader,
	uniforms: art.uniforms(art.defaults),
	call: art.draw(art.defaults),
})

const catalog = [
	sample(chaoticCircles),
	sample(meshWave),
	sample(molnarInterruptions),
	sample(noiseCircle),
	sample(orrery),
	sample(sticks),
	sample(topographic),
	sample(triangles),
]

const balanced = (source: string): boolean =>
	[...source].reduce((depth, char) => (depth < 0 ? depth : depth + (char === '{' ? 1 : char === '}' ? -1 : 0)), 0) === 0

describe.each(catalog)('$name shader', art => {
	it('starts with the ES 3.00 version line and has no unresolved template or comment', () => {
		for (const source of [art.shader.vertex, art.shader.fragment]) {
			expect(source.startsWith('#version 300 es\n')).toBe(true)
			expect(source).not.toContain('${')
			expect(source).not.toContain('//')
			expect(balanced(source)).toBe(true)
		}
	})

	it('declares every uniform it is given in a shader stage', () => {
		const names = Object.keys(art.uniforms)
		const sources = art.shader.vertex + art.shader.fragment
		for (const name of names) expect(sources).toMatch(new RegExp(`uniform \\w+ ${name};`))
	})

	it('defines both WGSL entry points and packs each shader uniform in declaration order', () => {
		const { code, layout } = art.shader.wgsl
		expect(code).toMatch(/@vertex\s+fn vs\(/)
		expect(code).toMatch(/@fragment\s+fn fs\(/)
		expect(code).not.toContain('${')
		expect(balanced(code)).toBe(true)
		const fields = code.match(/struct Uniforms \{([^}]*)\}/)?.[1] ?? ''
		expect([...fields.matchAll(/(\w+):/g)].map(field => field[1])).toEqual(layout)
		const supplied = Object.keys(art.uniforms)
		expect(layout.filter(key => !['resolution', 'time', 'pointer'].includes(key)).sort()).toEqual(supplied.sort())
	})

	it('draws a positive number of vertices with its defaults', () => {
		expect(art.call.vertices).toBeGreaterThan(0)
	})
})

describe('uniform clamping', () => {
	it('draws mesh nodes and each horizontal and vertical connection once', () => {
		expect(meshWave.draw({ ...meshWave.defaults, columns: 4, rows: 3, particles: 0 }).instances).toBe(29)
		expect(meshWave.draw({ ...meshWave.defaults, columns: 1, rows: 3, particles: 0 }).instances).toBe(5)
		expect(meshWave.draw({ ...meshWave.defaults, columns: 0, rows: -2, particles: 0 }).instances).toBe(1)
	})

	it('adds floating particles without changing the mesh geometry', () => {
		const settings = { ...meshWave.defaults, columns: 4, rows: 3 }
		expect(meshWave.draw({ ...settings, particles: 12 }).instances).toBe(41)
		expect(meshWave.draw({ ...settings, particles: -5 }).instances).toBe(29)
	})

	it('pulls the mesh toward the last pointer position within a radius', () => {
		expect(meshWave.shader.pointer).toBe('hold')
		expect(meshWave.uniforms({ ...meshWave.defaults, pull: 3, radius: -1 })).toMatchObject({ pull: 1, reach: 0 })
		expect(meshWave.uniforms({ ...meshWave.defaults, pull: 0.4, radius: 0.3 })).toMatchObject({ pull: 0.4, reach: 0.3 })
	})

	it('keeps orbital eccentricity where the Kepler solver converges', () => {
		expect(orrery.uniforms({ ...orrery.defaults, eccentricity: 5 }).eccentricity).toBe(0.8)
		expect(orrery.uniforms({ ...orrery.defaults, eccentricity: -1 }).eccentricity).toBe(0)
	})

	it('adds the star and the planet to the particles', () => {
		expect(orrery.draw({ ...orrery.defaults, particles: 1000 }).vertices).toBe(1002)
		expect(orrery.draw({ ...orrery.defaults, particles: -5 }).vertices).toBe(2)
	})

	it('keeps grid arts at one cell or more', () => {
		expect(triangles.uniforms({ ...triangles.defaults, columns: 0, rows: -2 }).grid).toEqual([1, 1])
	})

	it('draws one instance per cell', () => {
		expect(sticks.draw({ ...sticks.defaults, columns: 4, rows: 3 }).instances).toBe(12)
	})

	it('draws no circles for a negative count', () => {
		expect(chaoticCircles.draw({ ...chaoticCircles.defaults, circles: -3 }).instances).toBe(0)
	})

	it('draws one instance per cell for interruptions', () => {
		expect(molnarInterruptions.draw({ ...molnarInterruptions.defaults, columns: 4, rows: 3 }).instances).toBe(12)
	})
})
