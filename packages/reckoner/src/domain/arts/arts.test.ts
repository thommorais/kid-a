import { describe, expect, it } from 'vitest'
import type { Art } from '../art'
import { chaoticCircles } from './chaotic-circles'
import { hiddenSquares } from './hidden-squares'
import { hologramGlitch } from './hologram-glitch'
import { meshWave } from './mesh-wave'
import { molnarSquaresInTwoPositions } from './molnar-squares-in-two-positions'
import { molnarDisplacedSquares } from './molnar-displaced-squares'
import { molnarHommageADurer } from './molnar-hommage-a-durer'
import { molnarInterruptions } from './molnar-interruptions'
import { molnarQuadrilaterals } from './molnar-quadrilaterals'
import { molnarDisorderGrid } from './molnar-disorder-grid'
import { molnarRadialDistribution } from './molnar-radial-distribution'
import { molnarGridsOfCircles } from './molnar-grids-of-circles'
import { molnarSixteenElements } from './molnar-sixteen-elements'
import { molnarLettresDeMaMere } from './molnar-lettres-de-ma-mere'
import { molnarSquarePuzzle } from './molnar-square-puzzle'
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
	['mesh wave', meshWave as never],
	['molnar squares in two positions', molnarSquaresInTwoPositions as never],
	['molnar displaced squares', molnarDisplacedSquares as never],
	['molnar hommage a durer', molnarHommageADurer as never],
	['molnar interruptions', molnarInterruptions as never],
	['molnar quadrilaterals', molnarQuadrilaterals as never],
	['molnar disorder grid', molnarDisorderGrid as never],
	['molnar radial distribution', molnarRadialDistribution as never],
	['molnar grids of circles', molnarGridsOfCircles as never],
	['molnar sixteen elements', molnarSixteenElements as never],
	['molnar lettres de ma mere', molnarLettresDeMaMere as never],
	['molnar square puzzle', molnarSquarePuzzle as never],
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

describe('molnarSquaresInTwoPositions', () => {
	it('draws one instance per cell for 4 columns x 3 rows', () => {
		expect(
			molnarSquaresInTwoPositions.draw({
				...molnarSquaresInTwoPositions.defaults,
				columns: 4,
				rows: 3,
			}).instances,
		).toBe(12)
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
		expect(
			molnarDisorderGrid.draw({
				...molnarDisorderGrid.defaults,
				columns: 4,
				rows: 3,
			}).instances,
		).toBe(31)
	})
})

describe('molnarRadialDistribution', () => {
	it('draws the expected instance count for 7 rays', () => {
		expect(
			molnarRadialDistribution.draw({
				...molnarRadialDistribution.defaults,
				rays: 7,
			}).instances,
		).toBe(7)
	})
})

describe('molnarGridsOfCircles', () => {
	it('draws the expected instance count for 4 columns x 3 rows x 3 rings', () => {
		expect(
			molnarGridsOfCircles.draw({
				...molnarGridsOfCircles.defaults,
				columns: 4,
				rows: 3,
				rings: 3,
			}).instances,
		).toBe(1728)
	})
})

describe('molnarSixteenElements', () => {
	it('draws the expected instance count for the default 4 x 4 grid', () => {
		expect(molnarSixteenElements.draw({ ...molnarSixteenElements.defaults }).instances).toBe(48)
	})
})

describe('molnarLettresDeMaMere', () => {
	it('draws the expected instance count for 4 columns x 3 rows x 6 points', () => {
		expect(
			molnarLettresDeMaMere.draw({
				...molnarLettresDeMaMere.defaults,
				columns: 4,
				rows: 3,
				points: 6,
			}).instances,
		).toBe(60)
	})
})

describe('molnarSquarePuzzle', () => {
	it('draws the expected instance count for 4 columns x 3 rows', () => {
		expect(
			molnarSquarePuzzle.draw({
				...molnarSquarePuzzle.defaults,
				columns: 4,
				rows: 3,
			}).instances,
		).toBe(192)
	})
})
