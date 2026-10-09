import { describe, expect, it } from 'vitest'
import type { Art } from '../art'
import { chaoticCircles } from './chaotic-circles'
import { hiddenSquares } from './hidden-squares'
import { hologramGlitch } from './hologram-glitch'
import { molnarParallelStrokes } from './molnar-parallel-strokes'
import { molnarSquaresInTwoPositions } from './molnar-squares-in-two-positions'
import { molnarDisplacedSquares } from './molnar-displaced-squares'
import { molnarTrianglePairs } from './molnar-triangle-pairs'
import { molnarHommageADurer } from './molnar-hommage-a-durer'
import { molnarInterruptions } from './molnar-interruptions'
import { molnarQuadrilaterals } from './molnar-quadrilaterals'
import { molnarDisorderGrid } from './molnar-disorder-grid'
import { molnarConcentricSpiral } from './molnar-concentric-spiral'
import { molnarRadialDistribution } from './molnar-radial-distribution'
import { molnarArrows } from './molnar-arrows'
import { molnarSquaresGradient } from './molnar-squares-gradient'
import { noiseCircle } from './noise-circle'
import { orrery } from './orrery'
import { paintedStrata } from './painted-strata'
import { sticks } from './sticks'
import { strands } from './strands'
import { topographic } from './topographic'
import { triangles } from './triangles'

const catalog: readonly (readonly [string, Art<never>])[] = [
	['chaotic circles', chaoticCircles as never],
	['hidden squares', hiddenSquares as never],
	['hologram glitch', hologramGlitch as never],
	['molnar parallel strokes', molnarParallelStrokes as never],
	['molnar squares in two positions', molnarSquaresInTwoPositions as never],
	['molnar displaced squares', molnarDisplacedSquares as never],
	['molnar triangle pairs', molnarTrianglePairs as never],
	['molnar hommage a durer', molnarHommageADurer as never],
	['molnar interruptions', molnarInterruptions as never],
	['molnar quadrilaterals', molnarQuadrilaterals as never],
	['molnar disorder grid', molnarDisorderGrid as never],
	['molnar concentric spiral', molnarConcentricSpiral as never],
	['molnar radial distribution', molnarRadialDistribution as never],
	['molnar arrows', molnarArrows as never],
	['molnar squares gradient', molnarSquaresGradient as never],
	['noise circle', noiseCircle as never],
	['orrery', orrery as never],
	['painted strata', paintedStrata as never],
	['sticks', sticks as never],
	['strands', strands as never],
	['topographic', topographic as never],
	['triangles', triangles as never],
]

const balanced = (source: string): boolean =>
	[...source].reduce((depth, char) => (depth < 0 ? depth : depth + (char === '{' ? 1 : char === '}' ? -1 : 0)), 0) === 0

describe.each(catalog)('%s shader', (_name, art) => {
	it('starts with the ES 3.00 version line and has no unresolved template or comment', () => {
		for (const source of [art.shader.vertex, art.shader.fragment]) {
			expect(source.startsWith('#version 300 es\n')).toBe(true)
			expect(source).not.toContain('${')
			expect(source).not.toContain('//')
			expect(balanced(source)).toBe(true)
		}
	})

	it('declares every uniform it is given in a shader stage', () => {
		const names = Object.keys(art.uniforms(art.defaults as never))
		const sources = art.shader.vertex + art.shader.fragment
		for (const name of names) expect(sources).toMatch(new RegExp(`uniform \\w+ ${name};`))
	})

	it('draws a positive number of vertices with its defaults', () => {
		expect(art.draw(art.defaults as never).vertices).toBeGreaterThan(0)
	})
})

describe('uniform clamping', () => {
	it('keeps orbital eccentricity where the Kepler solver converges', () => {
		expect(orrery.uniforms({ ...orrery.defaults, eccentricity: 5 }).eccentricity).toBe(0.8)
		expect(orrery.uniforms({ ...orrery.defaults, eccentricity: -1 }).eccentricity).toBe(0)
	})

	it('adds the star and the planet to the particles', () => {
		expect(orrery.draw({ ...orrery.defaults, particles: 1000 }).vertices).toBe(1002)
		expect(orrery.draw({ ...orrery.defaults, particles: -5 }).vertices).toBe(2)
	})

	it('keeps grid arts at one cell or more', () => {
		expect(hiddenSquares.uniforms({ ...hiddenSquares.defaults, columns: 0, rows: -2 }).grid).toEqual([1, 1])
	})

	it('draws one instance per cell', () => {
		expect(sticks.draw({ ...sticks.defaults, columns: 4, rows: 3 }).instances).toBe(12)
	})

	it('caps strata layers at the shader loop limit', () => {
		expect(paintedStrata.uniforms({ ...paintedStrata.defaults, layers: 99 }).layers).toBe(24)
	})

	it('draws no circles for a negative count', () => {
		expect(chaoticCircles.draw({ ...chaoticCircles.defaults, circles: -3 }).instances).toBe(0)
	})

	it('turns the wave flag into a number', () => {
		expect(hiddenSquares.uniforms({ ...hiddenSquares.defaults, wave: true }).wave).toBe(1)
	})
})

describe('molnarParallelStrokes', () => {
	it('draws one instance per edge for 4 columns x 3 rows x 5 strokes', () => {
		expect(
			molnarParallelStrokes.draw({
				...molnarParallelStrokes.defaults,
				columns: 4,
				rows: 3,
				strokes: 5,
			}).instances,
		).toBe(60)
	})
})

describe('molnarSquaresInTwoPositions', () => {
	it('draws one instance per edge for 4 columns x 3 rows', () => {
		expect(
			molnarSquaresInTwoPositions.draw({
				...molnarSquaresInTwoPositions.defaults,
				columns: 4,
				rows: 3,
			}).instances,
		).toBe(48)
	})
})

describe('molnarDisplacedSquares', () => {
	it('draws one instance per edge for 4 columns x 3 rows', () => {
		expect(
			molnarDisplacedSquares.draw({
				...molnarDisplacedSquares.defaults,
				columns: 4,
				rows: 3,
			}).instances,
		).toBe(48)
	})
})

describe('molnarTrianglePairs', () => {
	it('draws one instance per edge for 4 columns x 3 rows', () => {
		expect(
			molnarTrianglePairs.draw({
				...molnarTrianglePairs.defaults,
				columns: 4,
				rows: 3,
			}).instances,
		).toBe(72)
	})
})

describe('molnar grid arts', () => {
	it('draws one instance per cell for interruptions', () => {
		expect(molnarInterruptions.draw({ ...molnarInterruptions.defaults, columns: 4, rows: 3 }).instances).toBe(12)
	})

	it('draws one instance per quadrilateral edge', () => {
		expect(
			molnarQuadrilaterals.draw({ ...molnarQuadrilaterals.defaults, columns: 4, rows: 3, levels: 2 }).instances,
		).toBe(96)
	})

	it('draws one instance per polyline segment in the scribble grid', () => {
		expect(
			molnarHommageADurer.draw({ ...molnarHommageADurer.defaults, columns: 4, rows: 3, points: 5 }).instances,
		).toBe(48)
	})
})

describe('molnarDisorderGrid', () => {
	it('draws the expected instance count for 4 columns x 3 rows', () => {
		expect(molnarDisorderGrid.draw(({
	...molnarDisorderGrid.defaults,
	columns: 4,
	rows: 3
})).instances).toBe(31)
	})
})

describe('molnarConcentricSpiral', () => {
	it('draws the expected instance count for 2 turns', () => {
		expect(molnarConcentricSpiral.draw(({
	...molnarConcentricSpiral.defaults,
	turns: 2
})).instances).toBe(96)
	})
})

describe('molnarRadialDistribution', () => {
	it('draws the expected instance count for 7 rays', () => {
		expect(molnarRadialDistribution.draw(({
	...molnarRadialDistribution.defaults,
	rays: 7
})).instances).toBe(7)
	})
})

describe('molnarArrows', () => {
	it('draws the expected instance count for 4 columns x 3 rows', () => {
		expect(molnarArrows.draw(({
	...molnarArrows.defaults,
	columns: 4,
	rows: 3
})).instances).toBe(36)
	})
})

describe('molnarSquaresGradient', () => {
	it('draws the expected instance count for 4 columns x 3 rows', () => {
		expect(
			molnarSquaresGradient.draw(({
	...molnarSquaresGradient.defaults,
	columns: 4,
	rows: 3
})).instances,
		).toBe(48)
	})
})
